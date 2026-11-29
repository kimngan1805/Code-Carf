import { ContestStatus, ExerciseKind, type PrismaClient } from "@prisma/client";
import { fenceCode } from "../src/features/contests/code-blocks";
import { sampleContestSeeds } from "../src/features/contest-showcase/catalog";
import {
  TREASURE_ISLAND_SLUG,
  treasureIslandSchedule,
} from "../src/features/contest-showcase/treasure-island-schedule";
import {
  TREASURE_ISLAND_EXERCISES,
  TREASURE_ISLAND_STAGES,
  type StageExercise,
} from "./seed-treasure-island";

/**
 * Tạo các cuộc thi đang trưng bày thành cuộc thi thật. Đề thi dùng lại các bài code của Sample
 * Contest; riêng Đảo Kho Báu C++ có đề riêng và do ban tổ chức quản lý.
 */
export async function seedShowcaseContests(
  prisma: PrismaClient,
  creatorId: string,
  exerciseIds: string[],
) {
  for (const seed of sampleContestSeeds()) {
    const { slug, ...data } = seed;
    if (slug === TREASURE_ISLAND_SLUG) {
      await seedTreasureIsland(prisma, { slug, ...data }, creatorId);
      continue;
    }
    const contest = await prisma.contest.upsert({
      where: { slug },
      update: { ...data, status: ContestStatus.PUBLISHED },
      create: { ...data, slug, status: ContestStatus.PUBLISHED, creatorId },
    });
    for (const [index, exerciseId] of exerciseIds.entries()) {
      await prisma.contestExercise.upsert({
        where: {
          contestId_position: { contestId: contest.id, position: index + 1 },
        },
        update: {},
        create: { contestId: contest.id, exerciseId, position: index + 1 },
      });
    }
  }
  console.log(
    "Showcase contests are now real: sign in as a student and register from /contests.",
  );
}

/**
 * Đảo Kho Báu do ban tổ chức quản lý trên web: seed chỉ tạo khi chưa có (bản nháp), không bao
 * giờ ghi đè đề, lịch, thí sinh hay kết quả đang có.
 */
async function seedTreasureIsland(
  prisma: PrismaClient,
  data: ReturnType<typeof sampleContestSeeds>[number],
  creatorId: string,
) {
  const contest = await prisma.contest.upsert({
    where: { slug: data.slug },
    update: {},
    create: { ...data, status: ContestStatus.DRAFT, creatorId },
    select: { id: true, _count: { select: { stages: true } } },
  });
  if (contest._count.stages === 0)
    await writeTreasureIslandContent(prisma, contest.id);
}

function exerciseData(exercise: StageExercise) {
  return {
    title: exercise.title,
    prompt:
      exercise.kind === "CODE" ? fenceCode(exercise.prompt) : exercise.prompt,
    difficulty: exercise.difficulty,
    kind: exercise.kind === "QUIZ" ? ExerciseKind.QUIZ : ExerciseKind.CODE,
    rubric: null,
  };
}

function exerciseContent(exercise: StageExercise) {
  return exercise.kind === "QUIZ"
    ? {
        quizQuestions: {
          create: exercise.questions.map((question, position) => ({
            position,
            ...question,
          })),
        },
      }
    : { testCases: { create: exercise.testCases } };
}

/**
 * Ghi đề, chặng và lịch mặc định của Đảo Kho Báu C++ (3 tối liên tiếp từ 19:00 giờ Việt Nam).
 * Chỉ gọi khi cuộc thi chưa có chặng, hoặc khi đưa bản demo trên máy về từ đầu.
 */
export async function writeTreasureIslandContent(
  prisma: PrismaClient,
  contestId: string,
) {
  const schedule = treasureIslandSchedule(Date.now());
  await prisma.$transaction(
    async (tx) => {
      await tx.contest.update({
        where: { id: contestId },
        data: {
          startsAt: schedule.startsAt,
          endsAt: schedule.endsAt,
          examStartsAt: schedule.examStartsAt,
          examEndsAt: schedule.examEndsAt,
          durationMinutes: schedule.durationMinutes,
        },
      });
      const old = await tx.contestExercise.findMany({
        where: { contestId },
        select: { exerciseId: true },
      });
      await tx.contestExercise.deleteMany({ where: { contestId } });
      // Đề soạn riêng cho cuộc thi và không dùng ở đâu khác thì xóa, tránh để lại bài mồ côi.
      await tx.exercise.deleteMany({
        where: {
          id: { in: old.map((row) => row.exerciseId) },
          roomId: null,
          creatorId: null,
          contests: { none: {} },
          submissions: { none: {} },
          reports: { none: {} },
        },
      });
      for (const [index, exercise] of TREASURE_ISLAND_EXERCISES.entries())
        await tx.contestExercise.create({
          data: {
            position: index + 1,
            contest: { connect: { id: contestId } },
            exercise: {
              create: {
                ...exerciseData(exercise),
                ...exerciseContent(exercise),
              },
            },
          },
        });
      for (const stage of TREASURE_ISLAND_STAGES) {
        const window = schedule.stages.find(
          (item) => item.number === stage.number,
        )!;
        const data = {
          name: stage.name,
          round: window.round,
          exerciseCount: stage.exercises.length,
          durationMinutes: window.durationMinutes,
          opensAt: window.opensAt,
          closesAt: window.closesAt,
          advanceTop: window.advanceTop,
          finalizedAt: null,
        };
        await tx.contestStage.upsert({
          where: { contestId_number: { contestId, number: stage.number } },
          update: data,
          create: { contestId, number: stage.number, ...data },
        });
      }
    },
    { timeout: 30_000 },
  );
}
