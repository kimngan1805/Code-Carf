import { ContestStatus, ExerciseKind, RoleName } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { gradeStoredContestQuiz } from "@/features/grading/contest-quiz";
import { listContestExercises } from "./repository";
import {
  createTimedContestSubmission,
  saveActiveDraft,
} from "./deadline-repository";
import {
  finalizeDueStages,
  loadOverallRanking,
  startStageAttempt,
} from "./stage-repository";

const hasDatabase = Boolean(process.env.DATABASE_URL);
const prefix = `it-stage-${Date.now()}`;
const MINUTE = 60_000;

/** Giải hai vòng: A (chặng 1, 2, lấy top 2) và B (chặng 3), mỗi chặng một bài trắc nghiệm. */
describe.skipIf(!hasDatabase)("staged contest (PostgreSQL integration)", () => {
  const users: string[] = [];
  const exercises: string[] = [];
  const stages: string[] = [];
  let contestId = "";
  const [A, B, C, D] = [0, 1, 2, 3];
  const ago = (minutes: number) => new Date(Date.now() - minutes * MINUTE);

  beforeAll(async () => {
    const role = await db.role.upsert({
      where: { name: RoleName.STUDENT },
      update: {},
      create: { name: RoleName.STUDENT },
    });
    for (const name of ["A", "B", "C", "D"])
      users.push(
        (
          await db.user.create({
            data: {
              email: `${prefix}-${name}@local.test`,
              name,
              passwordHash: "hash",
              roleId: role.id,
            },
          })
        ).id,
      );
    contestId = (
      await db.contest.create({
        data: {
          slug: prefix,
          title: "IT",
          status: ContestStatus.PUBLISHED,
          startsAt: ago(120),
          endsAt: ago(100),
          examStartsAt: ago(100),
          examEndsAt: new Date(Date.now() + 600 * MINUTE),
          durationMinutes: 700,
        },
      })
    ).id;
    for (const index of [0, 1, 2]) {
      const exercise = await db.exercise.create({
        data: {
          title: `Q${index}`,
          prompt: "p",
          kind: ExerciseKind.QUIZ,
          quizQuestions: {
            create: [0, 1].map((position) => ({
              position,
              prompt: "q",
              options: ["a", "b"],
              answer: 0,
              explanation: "",
            })),
          },
        },
      });
      exercises.push(exercise.id);
      await db.contestExercise.create({
        data: { contestId, exerciseId: exercise.id, position: index + 1 },
      });
      stages.push(
        (
          await db.contestStage.create({
            data: {
              contestId,
              number: index + 1,
              name: `S${index + 1}`,
              round: index < 2 ? "A" : "B",
              exerciseCount: 1,
              durationMinutes: 30,
              opensAt: ago(90),
              closesAt: new Date(Date.now() + 60 * MINUTE),
              advanceTop: index === 1 ? 2 : null,
            },
          })
        ).id,
      );
    }
    for (const userId of users)
      await db.contestParticipant.create({
        data: {
          contestId,
          userId,
          startedAt: ago(90),
          deadlineAt: new Date(Date.now() + 600 * MINUTE),
        },
      });
  });

  afterAll(async () => {
    await db.contestDraft.deleteMany({ where: { contestId } });
    await db.submission.deleteMany({ where: { contestId } });
    await db.contest.deleteMany({ where: { id: contestId } });
    await db.exercise.deleteMany({ where: { id: { in: exercises } } });
    await db.user.deleteMany({ where: { id: { in: users } } });
    await db.$disconnect();
  });

  const enter = (stage: number, user: number) =>
    db.contestStageAttempt.create({
      data: {
        stageId: stages[stage],
        userId: users[user],
        startedAt: ago(10),
        deadlineAt: new Date(Date.now() + 20 * MINUTE),
      },
    });
  const submit = (stage: number, user: number, score: number) =>
    db.submission.create({
      data: {
        contestId,
        userId: users[user],
        exerciseId: exercises[stage],
        status: "ACCEPTED",
        score,
      },
    });
  const close = async (stage: number) => {
    const now = new Date();
    await db.contestStage.update({
      where: { id: stages[stage] },
      data: { closesAt: now },
    });
    await db.contestStageAttempt.updateMany({
      where: { stageId: stages[stage] },
      data: { deadlineAt: now },
    });
    await new Promise((resolve) => setTimeout(resolve, 20));
  };
  const results = async (stage: number) =>
    new Map(
      (
        await db.contestStageResult.findMany({
          where: { stageId: stages[stage] },
        })
      ).map((item) => [users.indexOf(item.userId), item]),
    );
  const draft = (stage: number, user: number) =>
    saveActiveDraft(contestId, users[user], {
      exerciseId: exercises[stage],
      source: "[0,1]",
      language: "cpp",
    });

  it("auto-submits a leftover draft and finalizes exactly once under concurrency", async () => {
    await enter(0, A);
    await enter(0, B);
    await submit(0, A, 100);
    await draft(0, B);
    await close(0);
    const done = await Promise.all(
      Array.from({ length: 5 }, () => finalizeDueStages(contestId)),
    );
    expect(done.reduce((sum, value) => sum + value, 0)).toBe(1);
    const auto = await db.submission.findFirstOrThrow({
      where: { contestId, userId: users[B] },
    });
    expect(auto).toMatchObject({ autoSubmitted: true, score: 50 });
    const ranking = await results(0);
    expect(ranking.get(A)).toMatchObject({ rank: 1, totalScore: 100 });
    expect(ranking.get(B)).toMatchObject({ rank: 2, totalScore: 50 });
    // Không đặt top N: người vắng vẫn đi tiếp với 0 điểm.
    expect(ranking.get(C)).toMatchObject({ entered: false, advanced: true });
    expect(
      await db.notification.count({ where: { userId: { in: users } } }),
    ).toBeGreaterThanOrEqual(4);
  });

  it("refuses drafts and submissions once the stage is closed", async () => {
    await expect(draft(0, A)).rejects.toMatchObject({ code: "STAGE_TIME_UP" });
    await expect(
      createTimedContestSubmission(
        {
          userId: users[C],
          exerciseId: exercises[0],
          contestId,
          source: null,
          language: null,
          quizAnswers: [0, 0],
        },
        ExerciseKind.QUIZ,
      ),
    ).rejects.toMatchObject({ code: "STAGE_TIME_UP" });
  });

  it("cuts by the whole round's score and drops disqualified people", async () => {
    for (const user of [A, B, C, D]) await enter(1, user);
    await submit(1, A, 10);
    await submit(1, B, 70);
    await submit(1, C, 100);
    await submit(1, D, 100);
    await db.contestParticipant.update({
      where: { contestId_userId: { contestId, userId: users[D] } },
      data: { disqualifiedAt: new Date() },
    });
    await close(1);
    expect(await finalizeDueStages(contestId)).toBe(1);
    const ranking = await results(1);
    expect(ranking.has(D)).toBe(false);
    // Tổng vòng: B 120, A 110, C 100. Chỉ tính chặng 2 thì A đã bị loại.
    expect(ranking.get(B)).toMatchObject({ rank: 1, totalScore: 120 });
    expect(ranking.get(A)).toMatchObject({
      rank: 2,
      totalScore: 110,
      advanced: true,
    });
    expect(ranking.get(C)).toMatchObject({ rank: 3, advanced: false });
  });

  it("starts the stage clock once when two requests enter together", async () => {
    const stage = {
      id: stages[2],
      durationMinutes: 30,
      closesAt: new Date(Date.now() + 60 * MINUTE),
    };
    const entered = await Promise.all(
      Array.from({ length: 8 }, () =>
        startStageAttempt(stage, users[C], stage.closesAt),
      ),
    );
    expect(new Set(entered.map((item) => +item.startedAt)).size).toBe(1);
    await db.contestStageAttempt.deleteMany({
      where: { stageId: stages[2], userId: users[C] },
    });
  });

  it("waits for grading before finalizing, restarts the score and ranks overall", async () => {
    await enter(2, A);
    await submit(2, A, 40);
    await enter(2, B);
    const running = await db.submission.create({
      data: {
        contestId,
        userId: users[B],
        exerciseId: exercises[2],
        status: "RUNNING",
      },
    });
    await close(2);
    expect(await finalizeDueStages(contestId)).toBe(0);
    await db.submission.update({
      where: { id: running.id },
      data: { status: "ACCEPTED", score: 30 },
    });
    expect(await finalizeDueStages(contestId)).toBe(1);
    expect((await results(2)).get(A)).toMatchObject({
      totalScore: 40,
      rank: 1,
    });
    const overall = await loadOverallRanking(contestId, [
      { id: stages[0], number: 1, round: "A" },
      { id: stages[1], number: 2, round: "A" },
      { id: stages[2], number: 3, round: "B" },
    ]);
    expect(overall.map((item) => item.name)).toEqual(["A", "B", "C"]);
  });

  it("grades picked and typed answers, also from an auto-submitted draft", async () => {
    const exercise = await db.exercise.create({
      data: {
        title: "Key",
        prompt: "p",
        kind: ExerciseKind.QUIZ,
        quizQuestions: {
          create: [
            { position: 0, prompt: "q", options: ["a", "b"], answer: 1 },
            {
              position: 1,
              prompt: "q",
              options: [],
              answer: 0,
              keys: ["a * b"],
            },
            {
              position: 2,
              prompt: "q",
              options: [],
              answer: 0,
              keys: ["-12345"],
            },
            { position: 3, prompt: "q", options: [], answer: 0, keys: ["0"] },
          ],
        },
      },
    });
    exercises.push(exercise.id);
    await db.contestExercise.create({
      data: { contestId, exerciseId: exercise.id, position: 9 },
    });
    const grade = async (source: string, quizAnswers: number[]) => {
      const { id } = await db.submission.create({
        data: {
          contestId,
          userId: users[A],
          exerciseId: exercise.id,
          status: "RUNNING",
          source,
          quizAnswers,
        },
      });
      const result = await gradeStoredContestQuiz(id);
      await db.submission.delete({ where: { id } });
      return [result.correct, result.score];
    };
    expect(await grade('[1,"A*B","-12345","0"]', [1, -1, -1, -1])).toEqual([
      4, 100,
    ]);
    expect(await grade('[1,"a/b","",""]', [])).toEqual([1, 25]);
    // Gửi số vào câu điền key không được tính là đúng.
    expect(await grade("[0,0,0,0]", [0, 0, 0, 0])).toEqual([0, 0]);
    const [row] = (await listContestExercises(contestId)).filter(
      (item) => item.exercise.id === exercise.id,
    );
    expect(row.exercise.quizQuestions.map((item) => item.mask)).toEqual([
      "",
      "- - -",
      "------",
      "-",
    ]);
    expect(JSON.stringify(row)).not.toMatch(/12345|a \* b|"keys"|"answer"/);
    await db.contestExercise.deleteMany({ where: { exerciseId: exercise.id } });
  });

  it("does not finalize a draft contest", async () => {
    await db.contest.update({
      where: { id: contestId },
      data: { status: ContestStatus.DRAFT },
    });
    await db.contestStage.update({
      where: { id: stages[2] },
      data: { finalizedAt: null },
    });
    expect(await finalizeDueStages(contestId)).toBe(0);
  });
});
