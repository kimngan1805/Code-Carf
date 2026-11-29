import { SubmissionStatus } from "@prisma/client";
import { db } from "../../lib/db";
import { gradeQuiz } from "../quiz/grading";
import { matchesKey } from "../quiz/keys";
import { emitContestLeaderboardUpdated } from "../leaderboard/contest-events";
import { findContestExercisePoints, finishSubmission } from "./repository";

function parseList(source: string | null): unknown[] {
  try {
    const raw: unknown = JSON.parse(source ?? "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

/** Câu trả lời trắc nghiệm lưu trong bản nháp phòng thi (chuỗi JSON), chuẩn hóa về đúng số câu. */
export function parseQuizAnswers(source: string | null, count: number) {
  const list = parseList(source);
  return Array.from({ length: count }, (_, index) => {
    const value = list[index];
    return typeof value === "number" &&
      Number.isInteger(value) &&
      value >= 0 &&
      value <= 20
      ? value
      : -1;
  });
}

/** Chữ thí sinh đã điền ở từng câu điền key, "" khi bỏ trống hoặc là câu chọn đáp án. */
export function parseKeyAnswers(source: string | null, count: number) {
  const list = parseList(source);
  return Array.from({ length: count }, (_, index) =>
    typeof list[index] === "string" ? (list[index] as string) : "",
  );
}

/**
 * Chấm một bài trắc nghiệm đã lưu trong cuộc thi (nộp tay hoặc tự nộp khi hết giờ chặng) theo
 * điểm của bài trong cuộc thi, rồi tính lại điểm thí sinh. Đáp án đúng không trả về thí sinh.
 */
export async function gradeStoredContestQuiz(submissionId: string) {
  const submission = await db.submission.findUniqueOrThrow({
    where: { id: submissionId },
    select: {
      id: true,
      userId: true,
      contestId: true,
      exerciseId: true,
      source: true,
      quizAnswers: true,
      exercise: {
        select: {
          points: true,
          quizQuestions: {
            orderBy: { position: "asc" },
            select: { answer: true, explanation: true, keys: true },
          },
        },
      },
    },
  });
  const questions = submission.exercise.quizQuestions;
  const picked =
    submission.quizAnswers.length === questions.length
      ? submission.quizAnswers
      : parseQuizAnswers(submission.source, questions.length);
  const typed = parseKeyAnswers(submission.source, questions.length);
  // Câu điền key lưu như câu chọn: đúng thì bằng `answer`, sai hoặc trống là -1.
  const answers = questions.map((question, index) =>
    question.keys.length
      ? matchesKey(typed[index], question.keys)
        ? question.answer
        : -1
      : picked[index],
  );
  const points = submission.contestId
    ? ((await findContestExercisePoints(
        submission.contestId,
        submission.exerciseId,
      )) ?? submission.exercise.points)
    : submission.exercise.points;
  const grade = gradeQuiz(questions, answers, points);
  await db.submission.update({
    where: { id: submissionId },
    data: { quizAnswers: answers },
  });
  const outcome = {
    status: grade.passed
      ? SubmissionStatus.ACCEPTED
      : SubmissionStatus.REJECTED,
    score: grade.score,
    feedback: `Đúng ${grade.correct}/${grade.total} câu.`,
    runtimeMs: null,
    memoryKb: null,
  };
  await finishSubmission(
    submissionId,
    outcome,
    submission.contestId
      ? { contestId: submission.contestId, userId: submission.userId }
      : null,
  );
  if (submission.contestId) emitContestLeaderboardUpdated(submission.contestId);
  return {
    ...outcome,
    maxScore: points,
    correct: grade.correct,
    total: grade.total,
  };
}
