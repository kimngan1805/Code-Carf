import { ExerciseKind } from "@prisma/client";
import { AppError } from "@/lib/errors";
import { MAX_SOURCE_LENGTH, submitSolution } from "@/features/grading/submit";
import { gradeStoredContestQuiz } from "@/features/grading/contest-quiz";
import { getContestEntry } from "./service";
import { findUserContestSubmission, listContestExercises } from "./repository";
import {
  contestQuizSubmissionSchema,
  contestSubmissionSchema,
} from "./submission-schema";
import { assertParticipantCanEnter, getAttemptDeadline } from "./access";
import {
  createTimedContestSubmission,
  getContestSubmissionProgress,
} from "./deadline-repository";
import {
  closeExpiredStages,
  finishIfStagesDone,
  loadStageState,
  startStageAttempt,
} from "./stage-repository";
import { contestLanguages } from "./languages";
import type { ContestStage } from "./stages";
import { formatContestDate } from "./time";

/** Lý do không có chặng nào để vào lúc này (thể thức đấu loại). */
function noOpenStage(stages: ContestStage[]) {
  const next = stages.find((stage) =>
    ["upcoming", "waiting", "awaiting"].includes(stage.status),
  );
  if (!next)
    return new AppError(
      403,
      "CONTEST_FINISHED",
      "Bạn đã hoàn thành mọi chặng.",
    );
  const message =
    next.status === "upcoming" && next.opensAt
      ? `Chặng ${next.number} mở lúc ${formatContestDate(next.opensAt)}.`
      : next.status === "awaiting"
        ? `Bạn đã xong chặng ${next.number}. Kết quả công bố sau khi chặng đóng lúc ${next.closesAt ? formatContestDate(next.closesAt) : "--"}.`
        : `Chặng ${next.number} chỉ mở cho thí sinh đi tiếp sau khi chặng trước công bố kết quả.`;
  return new AppError(403, "STAGE_NOT_OPEN", message);
}

export async function getContestWorkspace(slug: string) {
  const entry = await getContestEntry(slug);
  // Chặng vừa hết giờ: tự nộp bài đang làm dở trước khi mở chặng tiếp theo.
  const closed = await closeExpiredStages(entry.contest.id, entry.userId);
  if (closed?.finished)
    throw new AppError(403, "CONTEST_FINISHED", "Bạn đã hoàn thành mọi chặng.");
  const [exercises, state] = await Promise.all([
    listContestExercises(entry.contest.id),
    loadStageState(entry.contest.id, entry.userId),
  ]);
  const { progress } = state;
  const serverNow = Date.now();
  assertParticipantCanEnter(entry.contest, entry.participant, serverNow);
  const attemptDeadline = getAttemptDeadline(entry.contest, entry.participant)!;
  // Cuộc thi theo hành trình chỉ mở đề của chặng hiện tại, với đồng hồ riêng của chặng.
  const stage = state.current;
  if (state.stages.length > 0 && !stage) throw noOpenStage(state.stages);
  const stageAttempt = stage
    ? (stage.attempt ??
      (await startStageAttempt(stage, entry.userId, attemptDeadline)))
    : null;
  const visible = stage ? exercises.slice(stage.start, stage.end) : exercises;
  const nextExerciseId = stage
    ? (visible.find(
        ({ exercise }) => !progress.submittedExerciseIds.includes(exercise.id),
      )?.exercise.id ?? null)
    : progress.nextExerciseId;
  return {
    userId: entry.userId,
    progress: { ...progress, nextExerciseId },
    stage:
      stage && stageAttempt
        ? {
            number: stage.number,
            name: stage.name,
            round: stage.round,
            durationMinutes: stage.durationMinutes,
            deadlineAt: stageAttempt.deadlineAt.toISOString(),
          }
        : null,
    proctoring: {
      violationCount: entry.participant.violationCount ?? 0,
      threshold: entry.contest.violationThreshold ?? 3,
      flagged: !!entry.participant.flaggedAt,
    },
    contest: {
      id: entry.contest.id,
      slug: entry.contest.slug,
      title: entry.contest.title,
      deadlineAt: attemptDeadline.toISOString(),
      examEndsAt: entry.contest.examEndsAt!.toISOString(),
    },
    serverNow,
    maxSourceLength: MAX_SOURCE_LENGTH,
    exercises: visible.map(({ exercise, points, position }) => ({
      ...exercise,
      points: points ?? exercise.points,
      position,
    })),
  };
}

export type ContestWorkspaceData = Awaited<
  ReturnType<typeof getContestWorkspace>
>;

function parseSubmission(body: unknown) {
  const quiz = contestQuizSubmissionSchema.safeParse(body);
  if (quiz.success) return { kind: ExerciseKind.QUIZ, ...quiz.data } as const;
  const code = contestSubmissionSchema.safeParse(body);
  if (code.success) return { kind: ExerciseKind.CODE, ...code.data } as const;
  throw new AppError(
    400,
    "INVALID_SUBMISSION",
    "Chọn bài, ngôn ngữ hợp lệ và nhập code (tối đa 64 KB).",
  );
}

export async function submitContestSolution(slug: string, body: unknown) {
  const parsed = parseSubmission(body);
  const entry = await getContestEntry(slug);
  if (
    parsed.kind === ExerciseKind.CODE &&
    !contestLanguages(slug).some((item) => item.id === parsed.language)
  )
    throw new AppError(
      400,
      "LANGUAGE_NOT_ALLOWED",
      "Cuộc thi này chỉ nhận bài viết bằng C++.",
    );
  const { stages, current: stage } = await loadStageState(
    entry.contest.id,
    entry.userId,
  );
  const exercises = await listContestExercises(entry.contest.id);
  if (stages.length > 0) {
    if (!stage) throw noOpenStage(stages);
    const allowed = exercises
      .slice(stage.start, stage.end)
      .some(({ exercise }) => exercise.id === parsed.exerciseId);
    if (!allowed)
      throw new AppError(
        409,
        "STAGE_LOCKED",
        `Bài này không thuộc chặng ${stage.number} đang mở.`,
      );
    if (!stage.attempt || +stage.attempt.deadlineAt <= Date.now())
      throw new AppError(
        403,
        "STAGE_TIME_UP",
        `Đã hết giờ chặng ${stage.number}. Bài đang làm dở sẽ được tự nộp.`,
      );
  }
  const result =
    parsed.kind === ExerciseKind.QUIZ
      ? await submitQuizAnswers(entry, parsed, exercises)
      : await submitSolution(
          {
            exerciseId: parsed.exerciseId,
            language: parsed.language,
            source: parsed.source,
            userId: entry.userId,
            contestId: entry.contest.id,
          },
          { createSubmission: createTimedContestSubmission },
        );
  const saved = await findUserContestSubmission(
    result.submissionId,
    entry.contest.id,
    entry.userId,
  );
  const progress = await getContestSubmissionProgress(
    entry.contest.id,
    entry.userId,
  );
  // Nộp xong bài cuối của chặng: dừng lại để thí sinh quay về bản đồ chờ chặng sau.
  const stageFinished =
    !!stage &&
    progress.submittedInOrder.slice(stage.start, stage.end).every(Boolean);
  // Thi lần lượt: chặng cuối xong (kể cả khi có bài bỏ trống do hết giờ) thì kết thúc lượt thi.
  if (stageFinished) await finishIfStagesDone(entry.contest.id, entry.userId);
  return {
    ...result,
    progress: stageFinished ? { ...progress, nextExerciseId: null } : progress,
    stageFinished: stageFinished ? stage.number : null,
    id: result.submissionId,
    exerciseId: parsed.exerciseId,
    createdAt: saved.createdAt.toISOString(),
  };
}

async function submitQuizAnswers(
  entry: { contest: { id: string }; userId: string },
  input: { exerciseId: string; answers: (number | string)[] },
  exercises: Awaited<ReturnType<typeof listContestExercises>>,
) {
  const exercise = exercises.find(
    (item) => item.exercise.id === input.exerciseId,
  )?.exercise;
  if (!exercise || exercise.kind !== ExerciseKind.QUIZ)
    throw new AppError(
      400,
      "INVALID_CONTEST_EXERCISE",
      "Bài trắc nghiệm không thuộc cuộc thi này.",
    );
  if (input.answers.length !== exercise.quizQuestions.length)
    throw new AppError(
      400,
      "INVALID_SUBMISSION",
      "Bài làm không khớp số câu hỏi. Vui lòng tải lại trang.",
    );
  const { id } = await createTimedContestSubmission(
    {
      userId: entry.userId,
      exerciseId: exercise.id,
      contestId: entry.contest.id,
      source: JSON.stringify(input.answers),
      language: null,
      quizAnswers: input.answers.map((value) =>
        typeof value === "number" ? value : -1,
      ),
    },
    ExerciseKind.QUIZ,
  );
  const graded = await gradeStoredContestQuiz(id);
  return {
    submissionId: id,
    status: graded.status,
    score: graded.score,
    maxScore: graded.maxScore,
    feedback: graded.feedback,
    runtimeMs: null,
    memoryKb: null,
    tests: [],
  };
}

export type ContestSubmissionResult = Awaited<
  ReturnType<typeof submitContestSolution>
>;
