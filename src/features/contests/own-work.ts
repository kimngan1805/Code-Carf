import { db } from "@/lib/db";
import { parseKeyAnswers } from "@/features/grading/contest-quiz";
import type { ContestStage } from "./stages";

/**
 * Bài làm của thí sinh ở các chặng đã chốt. Đáp án chỉ lộ ra sau khi chặng chốt, lúc không ai
 * còn nộp được bài của chặng đó nữa.
 */
export async function listOwnStageWork(
  contestId: string,
  userId: string,
  stages: ContestStage[],
) {
  const finalized = stages.filter(
    (stage) => stage.finalizedAt && stage.attempt,
  );
  if (finalized.length === 0) return [];
  const [exercises, submissions] = await Promise.all([
    db.contestExercise.findMany({
      where: { contestId },
      orderBy: [{ position: "asc" }, { exerciseId: "asc" }],
      select: {
        points: true,
        exercise: {
          select: {
            id: true,
            title: true,
            kind: true,
            points: true,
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
    }),
    db.submission.findMany({
      where: { contestId, userId },
      select: {
        exerciseId: true,
        score: true,
        feedback: true,
        source: true,
        quizAnswers: true,
        autoSubmitted: true,
      },
    }),
  ]);
  return finalized.map((stage) => ({
    number: stage.number,
    name: stage.name,
    score: stage.result?.score ?? 0,
    exercises: exercises.slice(stage.start, stage.end).map((item) => {
      const own = submissions.find(
        (submission) => submission.exerciseId === item.exercise.id,
      );
      const typed = parseKeyAnswers(
        own?.source ?? null,
        item.exercise.quizQuestions.length,
      );
      const quiz = item.exercise.kind === "QUIZ";
      return {
        id: item.exercise.id,
        title: item.exercise.title,
        maxScore: item.points ?? item.exercise.points,
        submitted: !!own,
        autoSubmitted: !!own?.autoSubmitted,
        score: own?.score ?? 0,
        feedback: own?.feedback ?? null,
        source: quiz ? null : (own?.source ?? null),
        questions: quiz
          ? item.exercise.quizQuestions.map((question, index) => ({
              ...question,
              chosen: own?.quizAnswers[index] ?? -1,
              typed: typed[index],
            }))
          : [],
      };
    }),
  }));
}

export type OwnStageWork = Awaited<ReturnType<typeof listOwnStageWork>>[number];
