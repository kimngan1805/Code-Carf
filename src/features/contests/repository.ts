import { keyMask } from "@/features/quiz/keys";
import { ContestStatus, Prisma } from "@prisma/client";
import { db } from "@/lib/db";

const summary = {
  id: true,
  slug: true,
  title: true,
  description: true,
  startsAt: true,
  endsAt: true,
  durationMinutes: true,
  examStartsAt: true,
  examEndsAt: true,
  penaltyMinutes: true,
  requireFaceCheck: true,
  violationThreshold: true,
  _count: { select: { exercises: true, participants: true, stages: true } },
} as const;

export function listContests() {
  return db.contest.findMany({
    where: { status: ContestStatus.PUBLISHED },
    select: summary,
    orderBy: [{ startsAt: "asc" }, { id: "asc" }],
  });
}

export function findPublishedContest(slug: string) {
  return db.contest.findFirst({
    where: { slug, status: ContestStatus.PUBLISHED },
    select: summary,
  });
}

export type ContestSummary = Awaited<ReturnType<typeof listContests>>[number];

/** Id các cuộc thi mà người dùng đã đăng ký, để lọc danh sách theo cá nhân. */
export async function listRegisteredContestIds(userId: string) {
  const rows = await db.contestParticipant.findMany({
    where: { userId },
    select: { contestId: true },
  });
  return rows.map((row) => row.contestId);
}

export function findContestParticipant(contestId: string, userId: string) {
  return db.contestParticipant.findUnique({
    where: { contestId_userId: { contestId, userId } },
    select: {
      joinedAt: true,
      startedAt: true,
      deadlineAt: true,
      finishedAt: true,
      violationCount: true,
      flaggedAt: true,
      faceVerifiedAt: true,
      disqualifiedAt: true,
      disqualifiedReason: true,
    },
  });
}

export async function registerContestParticipant(
  contestId: string,
  userId: string,
) {
  try {
    return await db.contestParticipant.upsert({
      where: { contestId_userId: { contestId, userId } },
      create: { contestId, userId },
      update: {},
      select: {
        joinedAt: true,
        startedAt: true,
        deadlineAt: true,
        finishedAt: true,
        faceVerifiedAt: true,
      },
    });
  } catch (error) {
    // Prisma may emulate an empty-update upsert. A concurrent request can win
    // the insert; return that registration instead of failing the second call.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const participant = await findContestParticipant(contestId, userId);
      if (participant) return participant;
    }
    throw error;
  }
}

export async function listContestExercises(contestId: string) {
  const rows = await db.contestExercise.findMany({
    where: { contestId },
    orderBy: [{ position: "asc" }, { exerciseId: "asc" }],
    select: {
      position: true,
      points: true,
      exercise: {
        select: {
          id: true,
          title: true,
          prompt: true,
          kind: true,
          points: true,
          timeLimitMs: true,
          memoryLimitKb: true,
          testCases: {
            where: { isHidden: false },
            orderBy: { id: "asc" },
            select: { id: true, input: true, expected: true },
          },
          // Không lấy đáp án đúng; key chỉ dùng để dựng khung ô trống ngay bên dưới.
          quizQuestions: {
            orderBy: { position: "asc" },
            select: { id: true, prompt: true, options: true, keys: true },
          },
        },
      },
    },
  });
  return rows.map((row) => ({
    ...row,
    exercise: {
      ...row.exercise,
      quizQuestions: row.exercise.quizQuestions.map(
        ({ keys, ...question }) => ({
          ...question,
          mask: keyMask(keys),
        }),
      ),
    },
  }));
}

export function listUserContestSubmissions(contestId: string, userId: string) {
  return db.submission.findMany({
    where: { contestId, userId },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: {
      id: true,
      exerciseId: true,
      language: true,
      status: true,
      score: true,
      feedback: true,
      createdAt: true,
      autoSubmitted: true,
    },
  });
}

export function findUserContestSubmission(
  id: string,
  contestId: string,
  userId: string,
) {
  return db.submission.findFirstOrThrow({
    where: { id, contestId, userId },
    select: { createdAt: true },
  });
}

/** Chỉ xóa lượt đăng ký chưa bắt đầu thi. */
export function removeContestParticipant(contestId: string, userId: string) {
  return db.contestParticipant.deleteMany({
    where: { contestId, userId, startedAt: null, disqualifiedAt: null },
  });
}
