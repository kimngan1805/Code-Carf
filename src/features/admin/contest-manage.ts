import { type Prisma, RoleName } from "@prisma/client";
import { z } from "zod";
import { requireRole } from "@/features/auth/service";
import { exerciseRows } from "@/features/exercises/rows";
import { exerciseFieldsSchema } from "@/features/exercises/authoring-schema";
import {
  finalizeDueStages,
  listContestStages,
} from "@/features/contests/stage-repository";
import { db } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";
import {
  publishChecklist,
  pushLaterStages,
  quickSchedule,
} from "./contest-schedule";

type Tx = Prisma.TransactionClient;
const MINUTE = 60_000;

const bad = (message: string) => new AppError(400, "INVALID_INPUT", message);
const conflict = (message: string) => new AppError(409, "CONFLICT", message);

/** Khóa cuộc thi để hai thao tác của ban tổ chức không chạy chồng nhau. */
async function lockContest(tx: Tx, contestId: string) {
  await tx.$queryRaw`SELECT "id" FROM "Contest" WHERE "id" = ${contestId} FOR UPDATE`;
  const contest = await tx.contest.findUnique({ where: { id: contestId } });
  if (!contest)
    throw new AppError(404, "CONTEST_NOT_FOUND", "Không tìm thấy cuộc thi.");
  return contest;
}

/** Thí sinh khóa trước chặng, cùng thứ tự với lúc nộp bài và lúc chốt chặng. */
async function lockSchedule(tx: Tx, contestId: string) {
  await tx.$queryRaw`SELECT "userId" FROM "ContestParticipant" WHERE "contestId" = ${contestId} ORDER BY "userId" FOR UPDATE`;
  await tx.$queryRaw`SELECT "id" FROM "ContestStage" WHERE "contestId" = ${contestId} ORDER BY "number" FOR UPDATE`;
  return listContestStages(contestId, tx);
}

const log = (tx: Tx, contestId: string, actor: string, action: string) =>
  tx.contestLog.create({ data: { contestId, actor, action } });

type Stage = Awaited<ReturnType<typeof listContestStages>>[number];

/**
 * Lưu lịch chặng rồi kéo theo mọi mốc phụ thuộc: lịch chung của cuộc thi, hạn cả lượt thi và
 * hạn chặng của thí sinh đang làm.
 */
async function saveSchedule(tx: Tx, contestId: string, stages: Stage[]) {
  for (const stage of stages) {
    if (stage.finalizedAt) continue;
    await tx.contestStage.update({
      where: { id: stage.id },
      data: {
        opensAt: stage.opensAt,
        closesAt: stage.closesAt,
        durationMinutes: stage.durationMinutes,
        advanceTop: stage.advanceTop,
        name: stage.name,
        round: stage.round,
      },
    });
    if (stage.closesAt)
      await tx.$executeRaw`
        UPDATE "ContestStageAttempt"
        SET "deadlineAt" = LEAST("startedAt" + ${stage.durationMinutes} * INTERVAL '1 minute', ${stage.closesAt}::timestamp)
        WHERE "stageId" = ${stage.id}`;
  }
  const first = stages[0]?.opensAt;
  const last = stages.at(-1)?.closesAt;
  if (!first || !last) return;
  const contest = await tx.contest.findUniqueOrThrow({
    where: { id: contestId },
    select: { endsAt: true },
  });
  await tx.contest.update({
    where: { id: contestId },
    data: {
      examStartsAt: first,
      examEndsAt: last,
      durationMinutes: Math.max(1, Math.ceil((+last - +first) / MINUTE)),
      endsAt:
        contest.endsAt && +contest.endsAt > +first ? first : contest.endsAt,
    },
  });
  await tx.contestParticipant.updateMany({
    where: { contestId, startedAt: { not: null }, finishedAt: null },
    data: { deadlineAt: last },
  });
}

const hasOpened = (
  status: string,
  stage: { opensAt: Date | null; finalizedAt: Date | null },
) =>
  status !== "DRAFT" &&
  (!!stage.finalizedAt || (!!stage.opensAt && Date.now() >= +stage.opensAt));

function assertWindows(stages: Stage[]) {
  for (const [index, stage] of stages.entries()) {
    if (!stage.opensAt || !stage.closesAt) continue;
    if (+stage.closesAt <= +stage.opensAt)
      throw bad(`Chặng ${stage.number}: giờ đóng phải sau giờ mở.`);
    const previous = stages[index - 1];
    if (previous?.closesAt && +stage.opensAt < +previous.closesAt)
      throw bad(
        `Chặng ${stage.number} phải mở sau khi chặng ${previous.number} đóng.`,
      );
  }
}

const date = z.iso.datetime({ offset: true });

/* ---------- Thông tin chung ---------- */

const infoSchema = z
  .object({
    contestId: z.string().min(1).max(100),
    title: z.string().trim().min(1, "Vui lòng nhập tên cuộc thi.").max(120),
    description: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập giới thiệu.")
      .max(500, "Giới thiệu tối đa 500 ký tự."),
    startsAt: date.nullable(),
    endsAt: date.nullable(),
    violationThreshold: z
      .number("Ngưỡng cảnh báo phải là số.")
      .int()
      .min(1, "Ngưỡng cảnh báo tối thiểu là 1.")
      .max(50),
  })
  .strict();

export async function updateContestInfo(input: unknown) {
  const user = await requireRole([RoleName.ADMIN]);
  const parsed = infoSchema.safeParse(input);
  if (!parsed.success)
    throw bad(parsed.error.issues[0]?.message ?? "Thông tin không hợp lệ.");
  const { contestId, startsAt, endsAt, ...rest } = parsed.data;
  const opens = startsAt ? new Date(startsAt) : null;
  const closes = endsAt ? new Date(endsAt) : null;
  if (opens && closes && +closes <= +opens)
    throw bad("Giờ đóng đăng ký phải sau giờ mở đăng ký.");
  await db.$transaction(async (tx) => {
    const contest = await lockContest(tx, contestId);
    const [first] = await listContestStages(contestId, tx);
    if (closes && first?.opensAt && +closes > +first.opensAt)
      throw bad("Đăng ký phải đóng trước hoặc đúng lúc chặng 1 mở.");
    if (contest.status !== "DRAFT" && (!opens || !closes))
      throw bad("Cuộc thi đã xuất bản phải có giờ mở và đóng đăng ký.");
    await tx.contest.update({
      where: { id: contestId },
      data: { ...rest, startsAt: opens, endsAt: closes },
    });
    // Hạ ngưỡng thì gắn cờ ngay những lượt thi đã vượt ngưỡng mới; nâng ngưỡng không gỡ cờ cũ.
    await tx.contestParticipant.updateMany({
      where: {
        contestId,
        flaggedAt: null,
        violationCount: { gt: rest.violationThreshold },
      },
      data: { flaggedAt: new Date() },
    });
    await log(tx, contestId, user.name, "Cập nhật thông tin cuộc thi");
  });
}

/* ---------- Xuất bản ---------- */

export async function loadChecklist(contestId: string, client: Tx = db) {
  const [contest, stages, rows] = await Promise.all([
    client.contest.findUniqueOrThrow({ where: { id: contestId } }),
    listContestStages(contestId, client),
    client.contestExercise.findMany({
      where: { contestId },
      orderBy: { position: "asc" },
      select: {
        exercise: {
          select: {
            kind: true,
            title: true,
            _count: { select: { testCases: true, quizQuestions: true } },
          },
        },
      },
    }),
  ]);
  let start = 0;
  return publishChecklist(
    contest,
    stages.map((stage) => {
      const slice = rows.slice(start, start + stage.exerciseCount);
      start += stage.exerciseCount;
      return {
        ...stage,
        exercises: slice.map(({ exercise }) => ({
          kind: exercise.kind,
          title: exercise.title,
          ready:
            exercise.kind === "QUIZ"
              ? exercise._count.quizQuestions > 0
              : exercise.kind === "CODE" && exercise._count.testCases > 0,
        })),
      };
    }),
    getEnv().GRADER_ADAPTER,
    Date.now(),
  );
}

export async function setContestPublished(
  contestId: string,
  published: boolean,
) {
  const user = await requireRole([RoleName.ADMIN]);
  await db.$transaction(async (tx) => {
    const contest = await lockContest(tx, contestId);
    if (published) {
      if (contest.status !== "DRAFT") return;
      const missing = (await loadChecklist(contestId, tx)).filter(
        (item) => !item.ok,
      );
      if (missing.length)
        throw conflict(
          `Chưa thể xuất bản: ${missing.map((item) => item.label.toLowerCase()).join("; ")}.`,
        );
    } else {
      const [stages, attempts] = await Promise.all([
        listContestStages(contestId, tx),
        tx.contestStageAttempt.count({ where: { stage: { contestId } } }),
      ]);
      if (
        attempts > 0 ||
        stages.some((stage) => hasOpened(contest.status, stage))
      )
        throw conflict(
          "Cuộc thi đã bắt đầu nên không gỡ xuất bản được nữa. Thí sinh vẫn cần xem kết quả.",
        );
    }
    await tx.contest.update({
      where: { id: contestId },
      data: { status: published ? "PUBLISHED" : "DRAFT" },
    });
    await log(
      tx,
      contestId,
      user.name,
      published ? "Xuất bản cuộc thi" : "Gỡ xuất bản, đưa về bản nháp",
    );
  });
}

/* ---------- Lịch và điều hành chặng ---------- */

const stageSchema = z
  .object({
    stageId: z.string().min(1).max(100),
    name: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập tên chặng.")
      .max(60, "Tên chặng tối đa 60 ký tự."),
    round: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập tên vòng.")
      .max(40, "Tên vòng tối đa 40 ký tự."),
    opensAt: date,
    closesAt: date,
    durationMinutes: z
      .number("Thời gian làm phải là số phút.")
      .int()
      .min(1, "Thời gian làm từ 1 phút.")
      .max(1440, "Thời gian làm tối đa 1440 phút."),
    advanceTop: z
      .number("Số người đi tiếp phải là số.")
      .int()
      .min(1, "Số người đi tiếp từ 1.")
      .max(100_000)
      .nullable(),
  })
  .strict();

async function stageContest(stageId: string) {
  const stage = await db.contestStage.findUnique({
    where: { id: stageId },
    select: { contestId: true },
  });
  if (!stage)
    throw new AppError(404, "STAGE_NOT_FOUND", "Không tìm thấy chặng.");
  return stage.contestId;
}

/**
 * Sửa một chặng chưa chốt. Chặng đã mở chỉ đổi được giờ đóng, thời gian làm và số người đi tiếp;
 * giờ đóng không được ở quá khứ. Thí sinh đang làm được cập nhật hạn chặng ngay.
 */
export async function updateContestStage(input: unknown) {
  const user = await requireRole([RoleName.ADMIN]);
  const parsed = stageSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw bad(
      issue?.path[0] === "opensAt" || issue?.path[0] === "closesAt"
        ? "Vui lòng chọn đủ giờ mở và giờ đóng."
        : (issue?.message ?? "Thông tin chặng không hợp lệ."),
    );
  }
  const data = parsed.data;
  const opensAt = new Date(data.opensAt);
  const closesAt = new Date(data.closesAt);
  const contestId = await stageContest(data.stageId);
  await db.$transaction(async (tx) => {
    const contest = await lockContest(tx, contestId);
    const stages = await lockSchedule(tx, contestId);
    const index = stages.findIndex((item) => item.id === data.stageId);
    const current = stages[index];
    if (current.finalizedAt)
      throw conflict("Chặng đã chốt kết quả, không đổi được nữa.");
    const opened = hasOpened(contest.status, current);
    // Ô nhập chỉ chính xác tới phút: chặng đã mở luôn giữ nguyên giờ mở đã lưu.
    const nextOpens = opened ? current.opensAt! : opensAt;
    if (opened && (data.round !== current.round || data.name !== current.name))
      throw conflict("Chặng đã mở nên không đổi tên chặng hay vòng được nữa.");
    if (contest.status !== "DRAFT") {
      const now = Date.now();
      if (!opened && +opensAt < now)
        throw bad("Giờ mở chặng phải ở tương lai.");
      if (+closesAt <= now)
        throw bad(
          'Giờ đóng chặng phải ở tương lai. Muốn đóng ngay, dùng nút "Đóng và chốt".',
        );
    }
    const next = stages.map((item) =>
      item.id === data.stageId
        ? {
            ...item,
            name: data.name,
            round: data.round,
            opensAt: nextOpens,
            closesAt,
            durationMinutes: data.durationMinutes,
            advanceTop: data.advanceTop,
          }
        : item,
    );
    assertWindows(next);
    const rounds = next.map((item) => item.round);
    if (
      rounds.some(
        (round, i) =>
          i > 0 && round !== rounds[i - 1] && rounds.indexOf(round) < i,
      )
    )
      throw bad("Các chặng cùng một vòng phải đứng liền nhau.");
    await saveSchedule(tx, contestId, next);
    await log(
      tx,
      contestId,
      user.name,
      `Sửa cài đặt chặng ${current.number}${current.advanceTop !== data.advanceTop ? `, lấy top ${data.advanceTop ?? "tất cả"}` : ""}`,
    );
  });
}

const quickSchema = z
  .object({
    contestId: z.string().min(1).max(100),
    firstOpensAt: date,
    windowMinutes: z.number().int().min(1).max(1440),
    gapMinutes: z.number().int().min(0).max(1440),
    durationMinutes: z.number().int().min(1).max(1440),
    dayPerRound: z.boolean(),
  })
  .strict();

export async function applyQuickSchedule(input: unknown) {
  const user = await requireRole([RoleName.ADMIN]);
  const parsed = quickSchema.safeParse(input);
  if (!parsed.success)
    throw bad(
      "Kiểm tra lại giờ mở chặng 1, thời gian mở (từ 1 phút), nghỉ giữa chặng và thời gian làm.",
    );
  const { contestId, firstOpensAt, ...options } = parsed.data;
  if (options.durationMinutes > options.windowMinutes)
    throw bad("Thời gian làm không được dài hơn thời gian mở chặng.");
  const first = new Date(firstOpensAt);
  if (+first <= Date.now()) throw bad("Giờ mở chặng 1 phải ở tương lai.");
  await db.$transaction(async (tx) => {
    const contest = await lockContest(tx, contestId);
    const stages = await lockSchedule(tx, contestId);
    if (stages.some((stage) => hasOpened(contest.status, stage)))
      throw conflict("Cuộc thi đã bắt đầu, chỉ sửa được lịch từng chặng.");
    const next = quickSchedule(stages, { ...options, firstOpensAt: first });
    await saveSchedule(tx, contestId, next);
    await log(tx, contestId, user.name, "Xếp lại lịch tất cả các chặng");
  });
}

/** Mở ngay một chặng chưa tới giờ: giữ độ dài khung giờ, các chặng sau bị chồng giờ được dời. */
export async function openStageNow(stageId: string) {
  const user = await requireRole([RoleName.ADMIN]);
  const contestId = await stageContest(stageId);
  await finalizeDueStages(contestId);
  await db.$transaction(async (tx) => {
    const contest = await lockContest(tx, contestId);
    const stages = await lockSchedule(tx, contestId);
    const index = stages.findIndex((item) => item.id === stageId);
    const stage = stages[index];
    if (contest.status !== "PUBLISHED")
      throw conflict("Hãy xuất bản cuộc thi trước khi mở chặng.");
    if (!stage.opensAt || !stage.closesAt)
      throw conflict("Chặng chưa có lịch.");
    if (hasOpened(contest.status, stage))
      throw conflict("Chặng này đã mở rồi.");
    if (index > 0 && !stages[index - 1].finalizedAt)
      throw conflict(
        `Chặng ${stages[index - 1].number} chưa chốt kết quả nên chưa biết ai được vào chặng ${stage.number}.`,
      );
    const now = new Date();
    const length = Math.max(
      +stage.closesAt - +stage.opensAt,
      stage.durationMinutes * MINUTE,
    );
    const next = pushLaterStages(
      stages.map((item) =>
        item.id === stageId
          ? { ...item, opensAt: now, closesAt: new Date(+now + length) }
          : item,
      ),
      index,
    );
    if (index === 0 && contest.startsAt && +contest.startsAt > +now)
      await tx.contest.update({
        where: { id: contestId },
        data: { startsAt: now },
      });
    await saveSchedule(tx, contestId, next);
    await log(tx, contestId, user.name, `Mở sớm chặng ${stage.number}`);
  });
}

/** Cho chặng đang mở thêm giờ: cả giờ đóng lẫn thời gian làm của thí sinh đang thi. */
export async function extendStage(stageId: string, minutes: number) {
  const user = await requireRole([RoleName.ADMIN]);
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 120)
    throw bad("Chỉ gia hạn từ 1 đến 120 phút mỗi lần.");
  const contestId = await stageContest(stageId);
  await db.$transaction(async (tx) => {
    const contest = await lockContest(tx, contestId);
    const stages = await lockSchedule(tx, contestId);
    const index = stages.findIndex((item) => item.id === stageId);
    const stage = stages[index];
    if (
      !hasOpened(contest.status, stage) ||
      stage.finalizedAt ||
      !stage.closesAt ||
      +stage.closesAt <= Date.now()
    )
      throw conflict("Chỉ gia hạn được chặng đang mở.");
    const next = pushLaterStages(
      stages.map((item) =>
        item.id === stageId
          ? {
              ...item,
              closesAt: new Date(+stage.closesAt! + minutes * MINUTE),
              durationMinutes: item.durationMinutes + minutes,
            }
          : item,
      ),
      index,
    );
    await saveSchedule(tx, contestId, next);
    await log(
      tx,
      contestId,
      user.name,
      `Gia hạn chặng ${stage.number} thêm ${minutes} phút`,
    );
  });
}

/** Đóng ngay chặng đang mở, tự nộp bài đang làm dở rồi chốt bảng xếp hạng. */
export async function closeStageNow(stageId: string) {
  const user = await requireRole([RoleName.ADMIN]);
  const contestId = await stageContest(stageId);
  await db.$transaction(async (tx) => {
    const contest = await lockContest(tx, contestId);
    const stages = await lockSchedule(tx, contestId);
    const stage = stages.find((item) => item.id === stageId)!;
    if (stage.finalizedAt) throw conflict("Chặng đã chốt kết quả.");
    if (!hasOpened(contest.status, stage))
      throw conflict("Chặng chưa mở nên chưa thể chốt.");
    const now = new Date();
    if (stage.closesAt && +stage.closesAt <= +now) return;
    await saveSchedule(
      tx,
      contestId,
      stages.map((item) =>
        item.id === stageId ? { ...item, closesAt: now } : item,
      ),
    );
    await log(tx, contestId, user.name, `Đóng sớm chặng ${stage.number}`);
  });
  await finalizeDueStages(contestId, Date.now());
  const after = await db.contestStage.findUniqueOrThrow({
    where: { id: stageId },
    select: { finalizedAt: true },
  });
  return { finalized: !!after.finalizedAt };
}

/* ---------- Đề thi ---------- */

async function editableStage(tx: Tx, stageId: string) {
  const row = await tx.contestStage.findUnique({
    where: { id: stageId },
    select: { contestId: true },
  });
  if (!row) throw new AppError(404, "STAGE_NOT_FOUND", "Không tìm thấy chặng.");
  const contest = await lockContest(tx, row.contestId);
  const stages = await lockSchedule(tx, row.contestId);
  const index = stages.findIndex((item) => item.id === stageId);
  const attempts = await tx.contestStageAttempt.count({ where: { stageId } });
  if (attempts > 0 || hasOpened(contest.status, stages[index]))
    throw conflict("Chặng đã mở nên đề đã khóa, không sửa được nữa.");
  const start = stages
    .slice(0, index)
    .reduce((sum, item) => sum + item.exerciseCount, 0);
  return { contestId: row.contestId, stage: stages[index], start };
}

async function orderedExercises(tx: Tx, contestId: string) {
  const rows = await tx.contestExercise.findMany({
    where: { contestId },
    orderBy: [{ position: "asc" }, { exerciseId: "asc" }],
    select: { exerciseId: true },
  });
  return rows.map((row) => row.exerciseId);
}

/** Ghi lại thứ tự đề 1..n (hai lượt vì vị trí là duy nhất trong cuộc thi). */
async function writeOrder(tx: Tx, contestId: string, ids: string[]) {
  for (const offset of [100_000, 1])
    for (const [index, exerciseId] of ids.entries())
      await tx.contestExercise.update({
        where: { contestId_exerciseId: { contestId, exerciseId } },
        data: { position: index + offset },
      });
}

const saveExerciseScope = z.object({
  stageId: z.string().min(1).max(100),
  exerciseId: z.string().min(1).max(100).nullable(),
  requestId: z.uuid(),
});

/** Thêm bài vào cuối chặng, hoặc sửa bài đã có của chặng. */
export async function saveContestExercise(body: unknown) {
  const user = await requireRole([RoleName.ADMIN]);
  const { stageId, exerciseId, requestId, ...rest } = (body ?? {}) as Record<
    string,
    unknown
  >;
  const scope = saveExerciseScope.safeParse({
    stageId,
    exerciseId: exerciseId ?? null,
    requestId,
  });
  const parsed = exerciseFieldsSchema.safeParse(rest);
  if (!scope.success) throw bad("Thông tin bài thi không hợp lệ.");
  if (!parsed.success)
    throw bad(parsed.error.issues[0]?.message ?? "Đề bài không hợp lệ.");
  if (parsed.data.kind === "HANDWRITTEN")
    throw bad("Bài thi theo chặng chỉ nhận trắc nghiệm hoặc lập trình.");
  const { fields, testCases, questions } = exerciseRows(parsed.data);
  const content = {
    testCases: { create: testCases },
    quizQuestions: { create: questions },
  };
  return db.$transaction(
    async (tx) => {
      const { contestId, stage, start } = await editableStage(
        tx,
        scope.data.stageId,
      );
      const ids = await orderedExercises(tx, contestId);
      const own = ids.slice(start, start + stage.exerciseCount);
      const id = scope.data.exerciseId;
      if (id) {
        if (!own.includes(id))
          throw new AppError(
            404,
            "EXERCISE_NOT_FOUND",
            "Bài không thuộc chặng này.",
          );
        await tx.exercise.update({
          where: { id },
          data: {
            testCases: { deleteMany: {} },
            quizQuestions: { deleteMany: {} },
          },
        });
        await tx.exercise.update({
          where: { id },
          data: { ...fields, ...content },
        });
        await log(
          tx,
          contestId,
          user.name,
          `Sửa đề chặng ${stage.number}: ${fields.title}`,
        );
        return { id };
      }
      // Bấm lưu lại sau khi mất mạng dùng cùng requestId nên không tạo trùng bài.
      const newId = `contest_${scope.data.requestId}`;
      if (own.includes(newId)) return { id: newId };
      if (own.length >= 20) throw bad("Mỗi chặng tối đa 20 bài.");
      await tx.exercise.create({ data: { id: newId, ...fields, ...content } });
      await tx.contestExercise.create({
        data: { contestId, exerciseId: newId, position: 200_000 },
      });
      await writeOrder(tx, contestId, [
        ...ids.slice(0, start + stage.exerciseCount),
        newId,
        ...ids.slice(start + stage.exerciseCount),
      ]);
      await tx.contestStage.update({
        where: { id: stage.id },
        data: { exerciseCount: { increment: 1 } },
      });
      await log(
        tx,
        contestId,
        user.name,
        `Thêm bài vào chặng ${stage.number}: ${fields.title}`,
      );
      return { id: newId };
    },
    { timeout: 15_000 },
  );
}

export async function moveContestExercise(
  stageId: string,
  exerciseId: string,
  direction: "up" | "down",
) {
  await requireRole([RoleName.ADMIN]);
  await db.$transaction(
    async (tx) => {
      const { contestId, stage, start } = await editableStage(tx, stageId);
      const ids = await orderedExercises(tx, contestId);
      const from = ids.indexOf(exerciseId);
      const to = from + (direction === "up" ? -1 : 1);
      if (
        from < start ||
        from >= start + stage.exerciseCount ||
        to < start ||
        to >= start + stage.exerciseCount
      )
        return;
      [ids[from], ids[to]] = [ids[to], ids[from]];
      await writeOrder(tx, contestId, ids);
    },
    { timeout: 15_000 },
  );
}

export async function deleteContestExercise(
  stageId: string,
  exerciseId: string,
) {
  const user = await requireRole([RoleName.ADMIN]);
  await db.$transaction(
    async (tx) => {
      const { contestId, stage, start } = await editableStage(tx, stageId);
      const ids = await orderedExercises(tx, contestId);
      const at = ids.indexOf(exerciseId);
      if (at < start || at >= start + stage.exerciseCount)
        throw new AppError(
          404,
          "EXERCISE_NOT_FOUND",
          "Bài không thuộc chặng này.",
        );
      await tx.contestExercise.delete({
        where: { contestId_exerciseId: { contestId, exerciseId } },
      });
      await writeOrder(
        tx,
        contestId,
        ids.filter((id) => id !== exerciseId),
      );
      await tx.contestStage.update({
        where: { id: stage.id },
        data: { exerciseCount: { decrement: 1 } },
      });
      const exercise = await tx.exercise.findUniqueOrThrow({
        where: { id: exerciseId },
        select: {
          title: true,
          roomId: true,
          creatorId: true,
          _count: {
            select: { contests: true, submissions: true, reports: true },
          },
        },
      });
      // Chỉ xóa hẳn bài soạn riêng cho cuộc thi và chưa dùng ở đâu khác.
      const unused =
        !exercise.roomId &&
        !exercise.creatorId &&
        Object.values(exercise._count).every((count) => count === 0);
      if (unused) await tx.exercise.delete({ where: { id: exerciseId } });
      await log(
        tx,
        contestId,
        user.name,
        `Xóa bài khỏi chặng ${stage.number}: ${exercise.title}`,
      );
    },
    { timeout: 15_000 },
  );
}

/* ---------- Thí sinh ---------- */

export async function addParticipant(contestId: string, email: string) {
  const user = await requireRole([RoleName.ADMIN]);
  const target = await db.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true, name: true, role: { select: { name: true } } },
  });
  if (!target) throw bad("Không có tài khoản nào dùng email này.");
  if (target.role.name !== RoleName.STUDENT)
    throw bad("Chỉ thêm được tài khoản học viên.");
  await db.$transaction(async (tx) => {
    await lockContest(tx, contestId);
    const [first] = await lockSchedule(tx, contestId);
    if (first?.finalizedAt)
      throw conflict("Chặng 1 đã chốt, không thêm thí sinh được nữa.");
    const exists = await tx.contestParticipant.findUnique({
      where: { contestId_userId: { contestId, userId: target.id } },
    });
    if (exists) throw conflict(`${target.name} đã có trong danh sách.`);
    await tx.contestParticipant.create({
      data: { contestId, userId: target.id },
    });
    await log(tx, contestId, user.name, `Thêm thí sinh ${target.name}`);
  });
}

/** Xóa khỏi danh sách khi chưa vào thi; đã vào thi thì chỉ truất quyền để giữ bài làm. */
export async function removeParticipant(contestId: string, userId: string) {
  const user = await requireRole([RoleName.ADMIN]);
  await db.$transaction(async (tx) => {
    await lockContest(tx, contestId);
    const participant = await tx.contestParticipant.findUnique({
      where: { contestId_userId: { contestId, userId } },
      select: { startedAt: true, user: { select: { name: true } } },
    });
    if (!participant) return;
    const results = await tx.contestStageResult.count({
      where: { userId, stage: { contestId } },
    });
    if (participant.startedAt || results > 0)
      throw conflict("Thí sinh đã vào thi. Hãy dùng Truất quyền thi.");
    await tx.contestParticipant.delete({
      where: { contestId_userId: { contestId, userId } },
    });
    await log(
      tx,
      contestId,
      user.name,
      `Xóa thí sinh ${participant.user.name} khỏi danh sách`,
    );
  });
}

export async function setDisqualified(
  contestId: string,
  userId: string,
  reason: string | null,
) {
  const user = await requireRole([RoleName.ADMIN]);
  const clean = reason?.trim() ?? null;
  if (clean !== null && (clean.length < 3 || clean.length > 300))
    throw bad("Lý do cần từ 3 đến 300 ký tự.");
  await db.$transaction(async (tx) => {
    const contest = await lockContest(tx, contestId);
    const key = { contestId_userId: { contestId, userId } };
    const participant = await tx.contestParticipant.findUnique({
      where: key,
      select: { user: { select: { name: true } } },
    });
    if (!participant)
      throw new AppError(404, "NOT_FOUND", "Không tìm thấy thí sinh.");
    await tx.contestParticipant.update({
      where: key,
      data: {
        disqualifiedAt: clean ? new Date() : null,
        disqualifiedReason: clean,
      },
    });
    await tx.notification.create({
      data: {
        userId,
        type: "CONTEST_ANNOUNCEMENT",
        title: clean
          ? `${contest.title}: bạn bị truất quyền thi`
          : `${contest.title}: bạn được khôi phục quyền thi`,
        body: clean
          ? `Lý do: ${clean}`
          : "Bạn có thể tiếp tục thi các chặng còn lại nếu đủ điều kiện.",
        href: `/contests/${contest.slug}`,
      },
    });
    await log(
      tx,
      contestId,
      user.name,
      clean
        ? `Truất quyền ${participant.user.name}: ${clean}`
        : `Khôi phục quyền thi cho ${participant.user.name}`,
    );
  });
}

export async function announce(contestId: string, message: string) {
  const user = await requireRole([RoleName.ADMIN]);
  const body = message.trim();
  if (body.length < 5 || body.length > 500)
    throw bad("Thông báo cần từ 5 đến 500 ký tự.");
  return db.$transaction(async (tx) => {
    const contest = await lockContest(tx, contestId);
    if (contest.status === "DRAFT")
      throw conflict("Cuộc thi chưa xuất bản nên chưa gửi thông báo được.");
    const participants = await tx.contestParticipant.findMany({
      where: { contestId },
      select: { userId: true },
    });
    await tx.notification.createMany({
      data: participants.map(({ userId }) => ({
        userId,
        type: "CONTEST_ANNOUNCEMENT" as const,
        title: `${contest.title}: thông báo từ ban tổ chức`,
        body,
        href: `/contests/${contest.slug}`,
      })),
    });
    await log(
      tx,
      contestId,
      user.name,
      `Gửi thông báo tới ${participants.length} thí sinh`,
    );
    return { sent: participants.length };
  });
}
