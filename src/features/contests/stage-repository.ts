import { SubmissionStatus, type Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";
import { gradePendingSubmission } from "@/features/grading/submit";
import { getContestSubmissionProgress } from "./deadline-repository";
import {
  earlierInRound,
  FINALIZE_GRACE_MS,
  isStageDue,
  rankOverall,
  rankStage,
  resolveContestStages,
  stageDeadline,
  type ContestStage,
  type StageAttempt,
} from "./stages";

const stageFields = {
  id: true,
  number: true,
  name: true,
  round: true,
  exerciseCount: true,
  durationMinutes: true,
  opensAt: true,
  closesAt: true,
  advanceTop: true,
  finalizedAt: true,
} as const;

export function listContestStages(
  contestId: string,
  client: Prisma.TransactionClient = db,
) {
  return client.contestStage.findMany({
    where: { contestId },
    orderBy: { number: "asc" },
    select: stageFields,
  });
}

export function listStageAttempts(contestId: string, userId: string) {
  return db.contestStageAttempt.findMany({
    where: { userId, stage: { contestId } },
    select: { stageId: true, startedAt: true, deadlineAt: true },
  });
}

export function listStageResults(contestId: string, userId: string) {
  return db.contestStageResult.findMany({
    where: { userId, stage: { contestId } },
    select: {
      stageId: true,
      score: true,
      timeMs: true,
      rank: true,
      entered: true,
      advanced: true,
      totalScore: true,
      totalTimeMs: true,
    },
  });
}

/** Thí sinh không còn chặng nào để làm hay chờ: đã chốt hết, bị loại, hoặc (thi lần lượt) đã xong. */
export function stagesOver(stages: ContestStage[]) {
  return (
    stages.length > 0 &&
    stages.every((stage) =>
      ["completed", "passed", "eliminated", "out"].includes(stage.status),
    )
  );
}

async function readStageState(contestId: string, userId: string, now: number) {
  const [stages, attempts, results, progress] = await Promise.all([
    listContestStages(contestId),
    listStageAttempts(contestId, userId),
    listStageResults(contestId, userId),
    getContestSubmissionProgress(contestId, userId),
  ]);
  return {
    progress,
    ...resolveContestStages(
      stages,
      progress.submittedInOrder,
      attempts,
      results,
      now,
    ),
  };
}

/**
 * Trạng thái các chặng của thí sinh tại thời điểm `now` (rỗng với cuộc thi thường). Chốt trước
 * các chặng đã tới hạn để thí sinh thấy ngay mình đi tiếp hay dừng lại.
 */
export async function loadStageState(
  contestId: string,
  userId: string,
  now = Date.now(),
) {
  await finalizeDueStages(contestId, now);
  return readStageState(contestId, userId, now);
}

/** Bắt đầu đồng hồ chặng khi thí sinh vào chặng lần đầu; vào lại không đặt lại giờ. */
export async function startStageAttempt(
  stage: { id: string; durationMinutes: number; closesAt: Date | null },
  userId: string,
  attemptDeadline: Date,
): Promise<StageAttempt> {
  const startedAt = new Date();
  // Hai yêu cầu vào phòng cùng lúc (hai tab, tải lại nhanh): chỉ lượt đầu tạo mốc giờ, lượt sau
  // đọc lại. `upsert` với phần update rỗng có thể báo trùng khóa trong trường hợp này.
  await db.contestStageAttempt.createMany({
    data: {
      stageId: stage.id,
      userId,
      startedAt,
      deadlineAt: stageDeadline(
        startedAt,
        stage.durationMinutes,
        attemptDeadline,
        stage.closesAt,
      ),
    },
    skipDuplicates: true,
  });
  return db.contestStageAttempt.findUniqueOrThrow({
    where: { stageId_userId: { stageId: stage.id, userId } },
    select: { stageId: true, startedAt: true, deadlineAt: true },
  });
}

/**
 * Hết giờ chặng: tự nộp bản nháp đang làm nếu nó thuộc chặng đã hết giờ, chưa được nộp và được
 * lưu trước hạn chặng; các bài còn lại của chặng không có bài nộp (0 điểm). Khi thí sinh không
 * còn chặng nào để làm hay chờ thì kết thúc lượt thi. Trả về id bài tự nộp (nếu có) và lượt thi
 * đã kết thúc hay chưa.
 */
export async function closeExpiredStages(
  contestId: string,
  userId: string,
  options: { finalize?: boolean } = {},
) {
  const now = Date.now();
  const [state, exercises] = await Promise.all([
    options.finalize === false
      ? readStageState(contestId, userId, now)
      : loadStageState(contestId, userId, now),
    db.contestExercise.findMany({
      where: { contestId },
      orderBy: [{ position: "asc" }, { exerciseId: "asc" }],
      select: { exerciseId: true },
    }),
  ]);
  if (state.stages.length === 0) return null;
  const over = stagesOver(state.stages);
  const key = { contestId_userId: { contestId, userId } };
  const submissionId = await db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "userId" FROM "ContestParticipant" WHERE "contestId" = ${contestId} AND "userId" = ${userId} FOR UPDATE`;
    const [participant, draft] = await Promise.all([
      tx.contestParticipant.findUnique({ where: key }),
      tx.contestDraft.findUnique({ where: key }),
    ]);
    if (!participant || participant.finishedAt) return null;
    let created: string | null = null;
    if (draft?.exerciseId) {
      const position = exercises.findIndex(
        ({ exerciseId }) => exerciseId === draft.exerciseId,
      );
      const stage = state.stages.find(
        (item) =>
          position >= item.start &&
          position < item.end &&
          item.attempt &&
          +item.attempt.deadlineAt <= now,
      );
      const existing = await tx.submission.findFirst({
        where: { contestId, userId, exerciseId: draft.exerciseId },
        select: { id: true },
      });
      if (
        stage?.attempt &&
        !existing &&
        draft.source.trim() &&
        draft.savedAt < stage.attempt.deadlineAt
      ) {
        const submission = await tx.submission.create({
          data: {
            contestId,
            userId,
            exerciseId: draft.exerciseId,
            source: draft.source,
            language: draft.language,
            autoSubmitted: true,
            flaggedForReview: !!participant.flaggedAt,
            status: "PENDING",
            // Bài tự nộp tính giờ tại hạn chặng, dù hệ thống xử lý muộn hơn.
            createdAt: stage.attempt.deadlineAt,
          },
          select: { id: true },
        });
        created = submission.id;
      }
      // Bản nháp của chặng đã hết giờ không được dùng lại ở chặng sau.
      if (stage) {
        await tx.contestDraft.update({
          where: key,
          data: { exerciseId: null, source: "", finalSubmissionId: created },
        });
      }
    }
    if (over)
      await tx.contestParticipant.update({
        where: key,
        data: { finishedAt: new Date(now) },
      });
    return created;
  });
  return { submissionId, finished: over };
}

/** Thi lần lượt: nộp xong bài cuối của chặng cuối thì kết thúc lượt thi dù có bài bỏ trống do hết giờ. */
export async function finishIfStagesDone(contestId: string, userId: string) {
  const state = await loadStageState(contestId, userId);
  if (!stagesOver(state.stages)) return false;
  await db.contestParticipant.updateMany({
    where: { contestId, userId, finishedAt: null },
    data: { finishedAt: new Date() },
  });
  return true;
}

/** Hạn chót của thí sinh ở chặng `number`, để đồng hồ phòng thi đếm theo chặng. */
export async function findStageDeadline(
  contestId: string,
  userId: string,
  number: number,
) {
  const attempt = await db.contestStageAttempt.findFirst({
    where: { userId, stage: { contestId, number } },
    select: { deadlineAt: true },
  });
  return attempt?.deadlineAt ?? null;
}

/** Bài (theo thứ tự đề) thuộc từng chặng. */
async function stageExerciseIds(contestId: string) {
  const [stages, exercises] = await Promise.all([
    listContestStages(contestId),
    db.contestExercise.findMany({
      where: { contestId },
      orderBy: [{ position: "asc" }, { exerciseId: "asc" }],
      select: { exerciseId: true },
    }),
  ]);
  let start = 0;
  return stages.map((stage) => {
    const ids = exercises
      .slice(start, start + stage.exerciseCount)
      .map((item) => item.exerciseId);
    start += stage.exerciseCount;
    return { stage, exerciseIds: ids };
  });
}

/**
 * Chốt lần lượt các chặng đã đóng khung giờ (an toàn khi gọi nhiều lần, từ nhiều yêu cầu cùng
 * lúc): tự nộp và chấm bản nháp còn dở của chặng, đợi bài đang chấm, rồi lưu bảng xếp hạng chặng,
 * danh sách đi tiếp và gửi thông báo. Trả về số chặng vừa chốt.
 */
export async function finalizeDueStages(contestId: string, now = Date.now()) {
  const due = await db.contestStage.count({
    where: {
      contestId,
      contest: { status: { not: "DRAFT" } },
      finalizedAt: null,
      closesAt: { lte: new Date(now) },
    },
  });
  if (due === 0) return 0;
  const groups = await stageExerciseIds(contestId);
  let finalized = 0;
  for (const [index, { stage, exerciseIds }] of groups.entries()) {
    if (stage.finalizedAt) continue;
    if (!stage.closesAt || now < +stage.closesAt) break;
    await submitLeftoverDrafts(contestId, exerciseIds);
    const grading = await db.submission.count({
      where: {
        contestId,
        exerciseId: { in: exerciseIds },
        status: { in: [SubmissionStatus.PENDING, SubmissionStatus.RUNNING] },
      },
    });
    if (!isStageDue(stage, grading, now)) break;
    const done = await finalizeStage(contestId, {
      stage,
      exerciseIds,
      earlierStageIds: earlierInRound(
        groups.map((group) => group.stage),
        index,
      ).map((item) => item.id),
      roundEnd: groups[index + 1]?.stage.round !== stage.round,
      previousStageId: index > 0 ? groups[index - 1].stage.id : null,
      last: index === groups.length - 1,
    });
    if (done) finalized += 1;
  }
  return finalized;
}

/** Bản nháp của chặng đã đóng mà thí sinh chưa quay lại: tự nộp và chấm ngay để kịp chốt. */
async function submitLeftoverDrafts(contestId: string, exerciseIds: string[]) {
  const drafts = await db.contestDraft.findMany({
    where: { contestId, exerciseId: { in: exerciseIds } },
    select: { userId: true },
  });
  for (const { userId } of drafts) {
    try {
      const closed = await closeExpiredStages(contestId, userId, {
        finalize: false,
      });
      if (closed?.submissionId)
        await gradePendingSubmission(closed.submissionId);
    } catch (error) {
      logger.error("contest.stage_draft_submit_failed", {
        contestId,
        userId,
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
}

async function finalizeStage(
  contestId: string,
  input: {
    stage: {
      id: string;
      number: number;
      name: string;
      advanceTop: number | null;
    };
    exerciseIds: string[];
    /** Các chặng trước cùng vòng: điểm và thời gian được cộng dồn. */
    earlierStageIds: string[];
    roundEnd: boolean;
    previousStageId: string | null;
    last: boolean;
  },
) {
  const {
    stage,
    exerciseIds,
    earlierStageIds,
    roundEnd,
    previousStageId,
    last,
  } = input;
  return db.$transaction(async (tx) => {
    // Cùng thứ tự khóa với lúc nộp bài (thí sinh trước, chặng sau) để không khóa chéo.
    await tx.$queryRaw`SELECT "userId" FROM "ContestParticipant" WHERE "contestId" = ${contestId} ORDER BY "userId" FOR UPDATE`;
    const [locked] = await tx.$queryRaw<
      { finalizedAt: Date | null; closesAt: Date | null }[]
    >`
      SELECT "finalizedAt", "closesAt" FROM "ContestStage" WHERE "id" = ${stage.id} FOR UPDATE`;
    if (
      !locked ||
      locked.finalizedAt ||
      !locked.closesAt ||
      +locked.closesAt > Date.now()
    )
      return false;
    // Bài vừa nộp sát giờ, sau lần đếm bên ngoài khóa: đợi chấm xong rồi mới chốt.
    const grading = await tx.submission.count({
      where: {
        contestId,
        exerciseId: { in: exerciseIds },
        status: { in: [SubmissionStatus.PENDING, SubmissionStatus.RUNNING] },
      },
    });
    if (grading > 0 && Date.now() < +locked.closesAt + FINALIZE_GRACE_MS)
      return false;

    const eligibleIds = previousStageId
      ? (
          await tx.contestStageResult.findMany({
            where: {
              stageId: previousStageId,
              advanced: true,
              user: {
                contestEntries: { some: { contestId, disqualifiedAt: null } },
              },
            },
            select: { userId: true },
          })
        ).map((item) => item.userId)
      : (
          await tx.contestParticipant.findMany({
            where: { contestId, disqualifiedAt: null },
            select: { userId: true },
          })
        ).map((item) => item.userId);

    const [attempts, submissions, earlier, contest] = await Promise.all([
      tx.contestStageAttempt.findMany({
        where: { stageId: stage.id, userId: { in: eligibleIds } },
        select: { userId: true, startedAt: true, deadlineAt: true },
      }),
      tx.submission.findMany({
        where: {
          contestId,
          userId: { in: eligibleIds },
          exerciseId: { in: exerciseIds },
        },
        select: {
          userId: true,
          exerciseId: true,
          score: true,
          createdAt: true,
        },
      }),
      tx.contestStageResult.findMany({
        where: {
          stageId: { in: earlierStageIds },
          userId: { in: eligibleIds },
        },
        select: { userId: true, score: true, timeMs: true },
      }),
      tx.contest.findUniqueOrThrow({
        where: { id: contestId },
        select: { slug: true, title: true },
      }),
    ]);

    const entrants = eligibleIds.map((userId) => {
      const attempt = attempts.find((item) => item.userId === userId);
      const own = submissions.filter((item) => item.userId === userId);
      const best = new Map<string, number>();
      for (const item of own)
        best.set(
          item.exerciseId,
          Math.max(best.get(item.exerciseId) ?? 0, item.score ?? 0),
        );
      const score = [...best.values()].reduce((sum, value) => sum + value, 0);
      const lastAt = own.length
        ? Math.max(...own.map((item) => +item.createdAt))
        : attempt
          ? +attempt.deadlineAt
          : null;
      const timeMs =
        attempt && lastAt !== null
          ? Math.max(0, lastAt - +attempt.startedAt)
          : null;
      const before = earlier.filter((item) => item.userId === userId);
      const times = [timeMs, ...before.map((item) => item.timeMs)].filter(
        (value) => value !== null,
      );
      return {
        userId,
        stageScore: score,
        stageTimeMs: timeMs,
        score: before.reduce((sum, item) => sum + item.score, score),
        timeMs: times.length
          ? times.reduce((sum, value) => sum + value, 0)
          : null,
      };
    });
    const ranked = rankStage(entrants, stage.advanceTop);
    const finalizedAt = new Date();

    if (ranked.length)
      await tx.contestStageResult.createMany({
        data: ranked.map((item) => ({
          stageId: stage.id,
          userId: item.userId,
          score: item.stageScore,
          timeMs: item.stageTimeMs,
          totalScore: item.score,
          totalTimeMs: item.timeMs,
          rank: item.rank,
          entered: item.stageTimeMs !== null,
          advanced: item.advanced,
        })),
        skipDuplicates: true,
      });
    await tx.contestStage.update({
      where: { id: stage.id },
      data: { finalizedAt },
    });
    await tx.contestLog.create({
      data: {
        contestId,
        actor: "Hệ thống",
        action: `Chốt kết quả chặng ${stage.number}: ${ranked.filter((item) => item.advanced).length}/${ranked.length} thí sinh đi tiếp`,
      },
    });

    // Bị loại hoặc đã xong chặng cuối thì kết thúc lượt thi.
    const finishedIds = ranked
      .filter((item) => last || !item.advanced)
      .map((item) => item.userId);
    if (finishedIds.length)
      await tx.contestParticipant.updateMany({
        where: { contestId, userId: { in: finishedIds }, finishedAt: null },
        data: { finishedAt: finalizedAt },
      });

    if (ranked.length)
      await tx.notification.createMany({
        data: ranked.map((item) => ({
          userId: item.userId,
          type: "CONTEST_STAGE_RESULT" as const,
          title: `${contest.title}: kết quả chặng ${stage.number}`,
          body: stageResultMessage(stage, item, ranked.length, {
            last,
            roundEnd,
          }),
          href: `/contests/${contest.slug}`,
          dedupeKey: `contest-stage:${stage.id}`,
        })),
        skipDuplicates: true,
      });
    return true;
  });
}

function stageResultMessage(
  stage: { number: number; name: string },
  item: {
    rank: number;
    score: number;
    stageScore: number;
    stageTimeMs: number | null;
    advanced: boolean;
  },
  total: number,
  { last, roundEnd }: { last: boolean; roundEnd: boolean },
) {
  const place = `Chặng ${stage.number} "${stage.name}"`;
  if (item.stageTimeMs === null && !item.advanced)
    return `${place}: bạn không vào thi và chưa đủ điều kiện đi tiếp. Cảm ơn bạn đã tham gia!`;
  if (item.stageTimeMs === null)
    return `${place}: bạn không vào thi nên được 0 điểm chặng này.`;
  const standing = `${item.stageScore} điểm, tổng vòng ${item.score} điểm, hạng ${item.rank}/${total}`;
  if (last) return `${place}: ${standing}. Chúc mừng bạn đã hoàn thành!`;
  if (!item.advanced)
    return `${place}: ${standing}, chưa đủ để đi tiếp. Cảm ơn bạn đã tham gia!`;
  return roundEnd
    ? `${place}: ${standing}. Chúc mừng, bạn vào vòng sau!`
    : `${place}: ${standing}. Hẹn bạn ở chặng ${stage.number + 1}.`;
}

/** Bảng xếp hạng đã chốt của một chặng. */
export function listStageStandings(stageId: string) {
  return db.contestStageResult.findMany({
    where: { stageId },
    orderBy: [{ rank: "asc" }, { userId: "asc" }],
    select: {
      userId: true,
      user: { select: { name: true } },
      score: true,
      timeMs: true,
      rank: true,
      entered: true,
      advanced: true,
      totalScore: true,
      totalTimeMs: true,
    },
  });
}

/** Kết quả của mọi chặng đã chốt, để xếp hạng chung cuộc (bỏ người bị truất quyền). */
export async function loadOverallRanking(
  contestId: string,
  stages: { id: string; number: number; round: string }[],
) {
  const rows = await db.contestStageResult.findMany({
    where: {
      stageId: { in: stages.map((stage) => stage.id) },
      user: { contestEntries: { some: { contestId, disqualifiedAt: null } } },
    },
    select: {
      userId: true,
      user: { select: { name: true } },
      totalScore: true,
      totalTimeMs: true,
      stage: { select: { number: true } },
    },
  });
  const names = new Map(rows.map((row) => [row.userId, row.user.name]));
  return rankOverall(
    rows.map((row) => ({
      userId: row.userId,
      stageNumber: row.stage.number,
      totalScore: row.totalScore,
      totalTimeMs: row.totalTimeMs,
    })),
    stages,
  ).map((item) => ({ ...item, name: names.get(item.userId) ?? "" }));
}

/** Chốt mọi cuộc thi có chặng tới hạn; chạy định kỳ trong tiến trình máy chủ. */
export async function finalizeAllDueContests(now = Date.now()) {
  const rows = await db.contestStage.findMany({
    where: {
      finalizedAt: null,
      closesAt: { lte: new Date(now) },
      contest: { status: { not: "DRAFT" } },
    },
    distinct: ["contestId"],
    select: { contestId: true },
  });
  for (const { contestId } of rows) {
    try {
      await finalizeDueStages(contestId, now);
    } catch (error) {
      logger.error("contest.stage_finalize_failed", {
        contestId,
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
}
