import { RoleName } from "@prisma/client";
import { cache } from "react";
import { requireRole } from "@/features/auth/service";
import {
  finalizeDueStages,
  listContestStages,
  listStageStandings,
  loadOverallRanking,
} from "@/features/contests/stage-repository";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { loadChecklist } from "./contest-manage";
import { placeInRound } from "./contest-schedule";

export type StagePhase = "draft" | "upcoming" | "open" | "grading" | "done";

/** Cuộc thi chia theo chặng, để ban tổ chức quản lý. */
export async function listStagedContests() {
  await requireRole([RoleName.ADMIN]);
  const contests = await db.contest.findMany({
    where: { stages: { some: {} } },
    orderBy: { createdAt: "asc" },
    select: {
      slug: true,
      title: true,
      description: true,
      status: true,
      examStartsAt: true,
      examEndsAt: true,
      stages: {
        orderBy: { number: "asc" },
        select: { finalizedAt: true, exerciseCount: true },
      },
      _count: { select: { participants: true } },
    },
  });
  return contests.map(({ _count, stages, ...contest }) => ({
    ...contest,
    stageCount: stages.length,
    finalizedCount: stages.filter((stage) => stage.finalizedAt).length,
    exerciseCount: stages.reduce((sum, stage) => sum + stage.exerciseCount, 0),
    participantCount: _count.participants,
  }));
}

export const contestStatusLabel = (contest: {
  status: string;
  stageCount: number;
  finalizedCount: number;
  examStartsAt: Date | null;
  now: number;
}) =>
  contest.status === "DRAFT"
    ? "Bản nháp"
    : contest.finalizedCount === contest.stageCount
      ? "Đã kết thúc"
      : contest.examStartsAt && +contest.examStartsAt <= contest.now
        ? "Đang diễn ra"
        : "Đã xuất bản";

/** Toàn bộ dữ liệu ban tổ chức cần về một cuộc thi; dùng chung cho mọi tab. */
export const getContestAdmin = cache(async (slug: string) => {
  await requireRole([RoleName.ADMIN]);
  const found = await db.contest.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!found)
    throw new AppError(404, "CONTEST_NOT_FOUND", "Không tìm thấy cuộc thi.");
  await finalizeDueStages(found.id);
  const contest = await db.contest.findUniqueOrThrow({
    where: { id: found.id },
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      status: true,
      startsAt: true,
      endsAt: true,
      examStartsAt: true,
      examEndsAt: true,
      violationThreshold: true,
    },
  });
  const now = Date.now();
  const [stages, exercises, participants, results, attempts, submissions] =
    await Promise.all([
      listContestStages(contest.id),
      db.contestExercise.findMany({
        where: { contestId: contest.id },
        orderBy: [{ position: "asc" }, { exerciseId: "asc" }],
        select: {
          points: true,
          exercise: {
            select: {
              id: true,
              title: true,
              kind: true,
              difficulty: true,
              points: true,
              _count: { select: { testCases: true, quizQuestions: true } },
            },
          },
        },
      }),
      db.contestParticipant.findMany({
        where: { contestId: contest.id },
        orderBy: [{ joinedAt: "asc" }, { userId: "asc" }],
        select: {
          userId: true,
          joinedAt: true,
          startedAt: true,
          violationCount: true,
          flaggedAt: true,
          disqualifiedAt: true,
          disqualifiedReason: true,
          user: { select: { name: true, email: true } },
        },
      }),
      db.contestStageResult.findMany({
        where: { stage: { contestId: contest.id } },
      }),
      db.contestStageAttempt.findMany({
        where: { stage: { contestId: contest.id } },
      }),
      db.submission.findMany({
        where: { contestId: contest.id },
        select: {
          id: true,
          userId: true,
          exerciseId: true,
          status: true,
          score: true,
          createdAt: true,
          autoSubmitted: true,
        },
      }),
    ]);

  let start = 0;
  const detailed = stages.map((stage, index) => {
    const own = exercises.slice(start, start + stage.exerciseCount);
    start += stage.exerciseCount;
    const ids = own.map(({ exercise }) => exercise.id);
    const stageAttempts = attempts.filter((item) => item.stageId === stage.id);
    const stageResults = results.filter((item) => item.stageId === stage.id);
    const previous = stages[index - 1];
    const active = new Set(
      participants
        .filter((item) => !item.disqualifiedAt)
        .map((item) => item.userId),
    );
    const eligible = stage.finalizedAt
      ? stageResults.map((item) => item.userId)
      : !previous
        ? [...active]
        : previous.finalizedAt
          ? results
              .filter(
                (item) =>
                  item.stageId === previous.id &&
                  item.advanced &&
                  active.has(item.userId),
              )
              .map((item) => item.userId)
          : null;
    const hasSubmittedAll = (attempt: { userId: string }) =>
      ids.every((id) =>
        submissions.some(
          (item) => item.userId === attempt.userId && item.exerciseId === id,
        ),
      );
    const opened =
      contest.status !== "DRAFT" && !!stage.opensAt && now >= +stage.opensAt;
    const closed = opened && !!stage.closesAt && now >= +stage.closesAt;
    const phase: StagePhase = stage.finalizedAt
      ? "done"
      : contest.status === "DRAFT"
        ? "draft"
        : closed
          ? "grading"
          : opened
            ? "open"
            : "upcoming";
    return {
      ...stage,
      ...placeInRound(stages, index),
      phase,
      locked: phase !== "draft" && phase !== "upcoming",
      eligibleIds: eligible,
      eligible: eligible?.length ?? null,
      entered: stageAttempts.length,
      submitted: stageAttempts.filter(hasSubmittedAll).length,
      working: stageAttempts.filter(
        (item) => +item.deadlineAt > now && !hasSubmittedAll(item),
      ).length,
      advanced: stageResults.filter((item) => item.advanced).length,
      maxScore: own.reduce(
        (sum, item) => sum + (item.points ?? item.exercise.points),
        0,
      ),
      exercises: own.map(({ exercise, points }) => ({
        id: exercise.id,
        title: exercise.title,
        kind: exercise.kind,
        difficulty: exercise.difficulty,
        points: points ?? exercise.points,
        items:
          exercise.kind === "QUIZ"
            ? exercise._count.quizQuestions
            : exercise._count.testCases,
      })),
    };
  });

  const current =
    detailed.find(
      (stage) => stage.phase === "open" || stage.phase === "grading",
    ) ??
    detailed.find((stage) => !stage.finalizedAt) ??
    null;

  const people = participants.map((item) => {
    const own = results.filter((result) => result.userId === item.userId);
    const last = detailed
      .filter((stage) => stage.finalizedAt)
      .map((stage) => ({
        stage,
        result: own.find((result) => result.stageId === stage.id),
      }))
      .filter((entry) => entry.result)
      .at(-1);
    const attempt =
      current && current.phase === "open"
        ? attempts.find(
            (entry) =>
              entry.stageId === current.id && entry.userId === item.userId,
          )
        : undefined;
    const doneInStage =
      !!attempt &&
      current!.exercises.filter((exercise) =>
        submissions.some(
          (submission) =>
            submission.userId === item.userId &&
            submission.exerciseId === exercise.id,
        ),
      ).length;
    const eliminated = !!last?.result && !last.result.advanced;
    const over = detailed.length > 0 && detailed.every((s) => s.finalizedAt);
    const state = item.disqualifiedAt
      ? ("disqualified" as const)
      : eliminated
        ? ("eliminated" as const)
        : over
          ? last
            ? ("finished" as const)
            : ("registered" as const)
          : attempt
            ? doneInStage === current!.exercises.length
              ? ("submitted" as const)
              : +attempt.deadlineAt > now
                ? ("working" as const)
                : ("submitted" as const)
            : last || item.startedAt
              ? ("waiting" as const)
              : ("registered" as const);
    return {
      userId: item.userId,
      name: item.user.name,
      email: item.user.email,
      joinedAt: item.joinedAt,
      started: !!item.startedAt || own.length > 0,
      violations: item.violationCount,
      flagged: !!item.flaggedAt,
      disqualifiedReason: item.disqualifiedReason,
      state,
      stateNote:
        state === "eliminated"
          ? `Dừng ở chặng ${last!.stage.number}`
          : state === "working"
            ? `Đang thi chặng ${current!.number} (${doneInStage}/${current!.exercises.length} bài)`
            : state === "submitted"
              ? `Đã nộp chặng ${current!.number}`
              : state === "waiting"
                ? current
                  ? `Chờ vào chặng ${current.number}`
                  : "Chờ kết quả"
                : state === "finished"
                  ? "Hoàn thành"
                  : state === "disqualified"
                    ? "Bị truất quyền"
                    : "Đã đăng ký",
      lastStage: last?.stage.number ?? null,
      lastRound: last?.stage.round ?? "",
      totalScore: last?.result?.totalScore ?? null,
      rank: last?.result?.rank ?? null,
    };
  });

  return {
    contest,
    now,
    stages: detailed,
    current,
    participants: people,
    statusLabel: contestStatusLabel({
      status: contest.status,
      stageCount: detailed.length,
      finalizedCount: detailed.filter((stage) => stage.finalizedAt).length,
      examStartsAt: contest.examStartsAt,
      now,
    }),
    started: detailed.some((stage) => stage.locked),
  };
});

export type ContestAdmin = Awaited<ReturnType<typeof getContestAdmin>>;

export async function getContestChecklist(contestId: string) {
  await requireRole([RoleName.ADMIN]);
  return loadChecklist(contestId);
}

export async function getContestLogs(contestId: string, take = 12) {
  await requireRole([RoleName.ADMIN]);
  return db.contestLog.findMany({
    where: { contestId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take,
  });
}

export async function getContestResults(slug: string) {
  const data = await getContestAdmin(slug);
  const finalized = data.stages.filter((stage) => stage.finalizedAt);
  const [overall, standings] = await Promise.all([
    loadOverallRanking(data.contest.id, data.stages),
    Promise.all(
      finalized.map(async (stage) => ({
        number: stage.number,
        name: stage.name,
        round: stage.round,
        advanceTop: stage.advanceTop,
        roundEnd: stage.position === stage.total,
        last: stage.number === data.stages.at(-1)?.number,
        cumulative: stage.position > 1,
        entries: (await listStageStandings(stage.id)).map((entry) => ({
          rank: entry.rank,
          name: entry.user.name,
          score: entry.score,
          timeMs: entry.timeMs,
          totalScore: entry.totalScore,
          totalTimeMs: entry.totalTimeMs,
          entered: entry.entered,
          advanced: entry.advanced,
          me: false,
        })),
      })),
    ),
  ]);
  return { ...data, overall, standings };
}

/** Hồ sơ thi của một thí sinh: từng chặng, từng bài nộp và các cảnh báo giám sát. */
export async function getParticipantDetail(slug: string, userId: string) {
  const data = await getContestAdmin(slug);
  const person = data.participants.find((item) => item.userId === userId);
  if (!person) throw new AppError(404, "NOT_FOUND", "Không tìm thấy thí sinh.");
  const [results, attempts, submissions, events] = await Promise.all([
    db.contestStageResult.findMany({
      where: { userId, stage: { contestId: data.contest.id } },
    }),
    db.contestStageAttempt.findMany({
      where: { userId, stage: { contestId: data.contest.id } },
    }),
    db.submission.findMany({
      where: { userId, contestId: data.contest.id },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        exerciseId: true,
        status: true,
        score: true,
        feedback: true,
        source: true,
        language: true,
        quizAnswers: true,
        autoSubmitted: true,
        createdAt: true,
        exercise: {
          select: {
            kind: true,
            quizQuestions: {
              orderBy: { position: "asc" },
              select: { prompt: true, options: true, answer: true, keys: true },
            },
          },
        },
      },
    }),
    db.proctoringEvent.findMany({
      where: { userId, contestId: data.contest.id },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: { id: true, type: true, createdAt: true },
    }),
  ]);
  return {
    contest: data.contest,
    person,
    events,
    stages: data.stages
      .map((stage) => ({
        id: stage.id,
        number: stage.number,
        name: stage.name,
        round: stage.round,
        maxScore: stage.maxScore,
        result: results.find((item) => item.stageId === stage.id) ?? null,
        attempt: attempts.find((item) => item.stageId === stage.id) ?? null,
        exercises: stage.exercises.map((exercise) => ({
          ...exercise,
          submission:
            submissions.find((item) => item.exerciseId === exercise.id) ?? null,
        })),
      }))
      .filter(
        (stage) =>
          stage.result ||
          stage.attempt ||
          stage.exercises.some((exercise) => exercise.submission),
      ),
  };
}

/** Bài thi để mở trong trình soạn; null khi không thuộc chặng. */
export async function getContestExercise(stageId: string, exerciseId: string) {
  await requireRole([RoleName.ADMIN]);
  const stage = await db.contestStage.findUnique({
    where: { id: stageId },
    select: { contestId: true },
  });
  if (!stage) return null;
  const link = await db.contestExercise.findUnique({
    where: {
      contestId_exerciseId: { contestId: stage.contestId, exerciseId },
    },
    select: {
      exercise: {
        select: {
          id: true,
          kind: true,
          rubric: true,
          title: true,
          prompt: true,
          difficulty: true,
          points: true,
          timeLimitMs: true,
          memoryLimitKb: true,
          testCases: {
            orderBy: { id: "asc" },
            select: {
              input: true,
              expected: true,
              isHidden: true,
              weight: true,
            },
          },
          quizQuestions: {
            orderBy: { position: "asc" },
            select: {
              prompt: true,
              options: true,
              answer: true,
              keys: true,
              explanation: true,
            },
          },
        },
      },
    },
  });
  return link?.exercise ?? null;
}
