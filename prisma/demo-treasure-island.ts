import { ISLAND_SOLUTIONS } from "./seed-treasure-island";
import { PrismaClient, RoleName } from "@prisma/client";
import { hash } from "bcryptjs";
import { TREASURE_ISLAND_SLUG } from "../src/features/contest-showcase/treasure-island-schedule";
import { gradePendingSubmission } from "../src/features/grading/submit";
import { sampleContestSeeds } from "../src/features/contest-showcase/catalog";
import { writeTreasureIslandContent } from "./seed-showcase-contests";

/**
 * Công cụ quay demo Đảo Kho Báu C++ trên máy phát triển:
 *
 *   npm run demo:island reset     đưa cuộc thi về bản nháp, đề gốc, chưa có thí sinh
 *   npm run demo:island register  cho các thí sinh ảo đăng ký
 *   npm run demo:island play      thí sinh ảo làm chặng đang mở, chấm thật
 *
 * Chỉ chạy với cơ sở dữ liệu trên máy (localhost), không bao giờ chạy với bản online.
 */
const prisma = new PrismaClient();

/** Tên, trình độ (tỉ lệ làm đúng) và tốc độ (phần thời gian dùng để làm bài). */
const PEOPLE: [string, string, number, number][] = [
  ["tran-gia-khanh", "Trần Gia Khánh", 1, 0.5],
  ["le-bao-ngoc", "Lê Bảo Ngọc", 0.97, 0.45],
  ["pham-duc-minh", "Phạm Đức Minh", 0.92, 0.6],
  ["vo-thanh-truc", "Võ Thanh Trúc", 0.9, 0.5],
  ["nguyen-hoang-long", "Nguyễn Hoàng Long", 0.85, 0.7],
  ["dang-thuy-linh", "Đặng Thùy Linh", 0.8, 0.55],
  ["bui-quoc-anh", "Bùi Quốc Anh", 0.75, 0.65],
  ["huynh-my-duyen", "Huỳnh Mỹ Duyên", 0.7, 0.6],
  ["do-tuan-kiet", "Đỗ Tuấn Kiệt", 0.6, 0.8],
  ["phan-khanh-vy", "Phan Khánh Vy", 0.55, 0.7],
  ["ho-nhat-nam", "Hồ Nhật Nam", 0.45, 0.4],
  ["truong-yen-nhi", "Trương Yến Nhi", 0.35, 0.75],
];
const email = (key: string) => `thi-${key}@local.test`;

function assertLocal() {
  const host = new URL(process.env.DATABASE_URL ?? "").hostname;
  if (!["localhost", "127.0.0.1", "[::1]"].includes(host))
    throw new Error("Chỉ chạy với cơ sở dữ liệu trên máy.");
}

/** Số giả ngẫu nhiên cố định theo khóa, để mỗi lần quay cho cùng một kết quả. */
function chance(key: string) {
  let value = 2166136261;
  for (const char of key)
    value = Math.imul(value ^ char.charCodeAt(0), 16777619) >>> 0;
  value ^= value >>> 15;
  value = Math.imul(value, 2246822519) >>> 0;
  return ((value ^ (value >>> 13)) >>> 0) / 4294967296;
}

async function contestId() {
  const contest = await prisma.contest.findUnique({
    where: { slug: TREASURE_ISLAND_SLUG },
    select: { id: true, status: true },
  });
  if (!contest) throw new Error("Chưa có Đảo Kho Báu, chạy npm run db:seed.");
  return contest;
}

async function reset() {
  const { id } = await contestId();
  const ours = { contestId: id };
  await prisma.$transaction([
    prisma.contestDraft.deleteMany({ where: ours }),
    prisma.submission.deleteMany({ where: ours }),
    prisma.proctoringEvent.deleteMany({ where: ours }),
    prisma.contestStageResult.deleteMany({ where: { stage: ours } }),
    prisma.contestStageAttempt.deleteMany({ where: { stage: ours } }),
    prisma.contestParticipant.deleteMany({ where: ours }),
    prisma.contestLog.deleteMany({ where: ours }),
    prisma.notification.deleteMany({
      where: { href: { startsWith: `/contests/${TREASURE_ISLAND_SLUG}` } },
    }),
  ]);
  await writeTreasureIslandContent(prisma, id);
  const seed = sampleContestSeeds().find(
    (item) => item.slug === TREASURE_ISLAND_SLUG,
  )!;
  await prisma.contest.update({
    where: { id },
    data: {
      title: seed.title,
      description: seed.description,
      status: "DRAFT",
      startsAt: new Date(Date.now() - 60_000),
      endsAt: seed.examStartsAt,
      violationThreshold: 3,
    },
  });
  // Ít thí sinh hơn giải thật nên số người đi tiếp cũng nhỏ lại.
  for (const [number, advanceTop] of [
    [3, 8],
    [6, 4],
  ])
    await prisma.contestStage.update({
      where: { contestId_number: { contestId: id, number } },
      data: { advanceTop },
    });
  const role = await prisma.role.findUniqueOrThrow({
    where: { name: RoleName.STUDENT },
  });
  const passwordHash = await hash(
    process.env.SEED_PASSWORD ?? "LocalDev123!",
    12,
  );
  for (const [key, name] of PEOPLE)
    await prisma.user.upsert({
      where: { email: email(key) },
      update: { name },
      create: {
        email: email(key),
        name,
        passwordHash,
        roleId: role.id,
        onboardedAt: new Date(),
      },
    });
  console.log("Đã đưa Đảo Kho Báu về bản nháp, sẵn sàng quay từ đầu.");
}

async function register() {
  const { id, status } = await contestId();
  if (status !== "PUBLISHED") throw new Error("Hãy xuất bản cuộc thi trước.");
  for (const [key] of PEOPLE) {
    const user = await prisma.user.findUniqueOrThrow({
      where: { email: email(key) },
    });
    await prisma.contestParticipant.upsert({
      where: { contestId_userId: { contestId: id, userId: user.id } },
      update: {},
      create: { contestId: id, userId: user.id },
    });
  }
  console.log(`${PEOPLE.length} thí sinh ảo đã đăng ký.`);
}

async function play() {
  const { id } = await contestId();
  const stages = await prisma.contestStage.findMany({
    where: { contestId: id },
    orderBy: { number: "asc" },
  });
  const now = Date.now();
  const index = stages.findIndex(
    (stage) =>
      !stage.finalizedAt &&
      stage.opensAt &&
      stage.closesAt &&
      +stage.opensAt <= now &&
      now < +stage.closesAt,
  );
  if (index < 0) throw new Error("Không có chặng nào đang mở.");
  const stage = stages[index];
  const start = stages
    .slice(0, index)
    .reduce((sum, item) => sum + item.exerciseCount, 0);
  const links = (
    await prisma.contestExercise.findMany({
      where: { contestId: id },
      orderBy: { position: "asc" },
      include: {
        exercise: {
          include: { quizQuestions: { orderBy: { position: "asc" } } },
        },
      },
    })
  ).slice(start, start + stage.exerciseCount);
  let played = 0;
  for (const [key, , skill, pace] of PEOPLE) {
    const user = await prisma.user.findUniqueOrThrow({
      where: { email: email(key) },
    });
    const participant = await prisma.contestParticipant.findUnique({
      where: { contestId_userId: { contestId: id, userId: user.id } },
    });
    if (!participant || participant.disqualifiedAt) continue;
    if (index > 0) {
      const before = await prisma.contestStageResult.findUnique({
        where: {
          stageId_userId: { stageId: stages[index - 1].id, userId: user.id },
        },
      });
      if (!before?.advanced) continue;
    }
    const already = await prisma.contestStageAttempt.findUnique({
      where: { stageId_userId: { stageId: stage.id, userId: user.id } },
    });
    if (already) continue;
    // Coi như vào thi từ lúc chặng mở và nộp ngay bây giờ, nhanh chậm theo từng người.
    const opened = +stage.opensAt!;
    const startedAt = new Date(
      opened + (now - opened) * (1 - pace) * (0.8 + chance(key) * 0.2),
    );
    await prisma.contestParticipant.update({
      where: { contestId_userId: { contestId: id, userId: user.id } },
      data: {
        startedAt: participant.startedAt ?? startedAt,
        deadlineAt: stages.at(-1)!.closesAt,
      },
    });
    await prisma.contestStageAttempt.create({
      data: {
        stageId: stage.id,
        userId: user.id,
        startedAt,
        deadlineAt: new Date(
          Math.min(
            +startedAt + stage.durationMinutes * 60_000,
            +stage.closesAt!,
          ),
        ),
      },
    });
    for (const { exercise } of links) {
      const right = (n: number) =>
        chance(`${key}-${stage.number}-${exercise.title}-${n}`) < skill;
      const quiz = exercise.kind === "QUIZ";
      const answers = exercise.quizQuestions.map((question, n) =>
        question.keys.length
          ? right(n)
            ? question.keys[0]
            : "sai"
          : right(n)
            ? question.answer
            : (question.answer + 1) % question.options.length,
      );
      const wrong = "#include <iostream>\nint main(){ std::cout << 0; }";
      const submission = await prisma.submission.create({
        data: {
          contestId: id,
          userId: user.id,
          exerciseId: exercise.id,
          status: "PENDING",
          source: quiz
            ? JSON.stringify(answers)
            : right(0)
              ? (ISLAND_SOLUTIONS[exercise.title] ?? wrong)
              : wrong,
          language: "cpp",
        },
      });
      await gradePendingSubmission(submission.id);
    }
    played += 1;
  }
  console.log(`${played} thí sinh ảo đã nộp chặng ${stage.number}.`);
}

const commands: Record<string, () => Promise<void>> = { reset, register, play };

async function main() {
  assertLocal();
  const command = commands[process.argv[2] ?? ""];
  if (!command)
    throw new Error("Dùng: npm run demo:island reset | register | play");
  await command();
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
