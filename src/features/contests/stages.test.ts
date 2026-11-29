import { describe, expect, it } from "vitest";
import {
  earlierInRound,
  FINALIZE_GRACE_MS,
  isStageDue,
  rankOverall,
  rankStage,
  resolveContestStages,
  stageDeadline,
  type StageDefinition,
  type StageResult,
} from "./stages";

const now = Date.UTC(2026, 10, 29, 12);
const minutes = (value: number) => new Date(now + value * 60000);

/** Chặng không có khung giờ: làm lần lượt như cuộc thi cũ. */
const plain = (id: string, number: number, exerciseCount: number) => ({
  id,
  number,
  name: `Chặng ${number}`,
  round: "",
  exerciseCount,
  durationMinutes: 30,
  opensAt: null,
  closesAt: null,
  advanceTop: null,
  finalizedAt: null,
});
const sequential = [plain("s4", 4, 5), plain("s5", 5, 4), plain("s6", 6, 2)];
const done = (count: number, total = 11) =>
  Array.from({ length: total }, (_, index) => index < count);
const attempt = (stageId: string, minutesLeft: number) => ({
  stageId,
  startedAt: minutes(-1),
  deadlineAt: minutes(minutesLeft),
});

/** Ba chặng đấu loại, mỗi chặng 1 bài; chặng 1 đã qua giờ, chặng 2 đang mở, chặng 3 chưa mở. */
const knockout: StageDefinition[] = [
  {
    ...plain("k1", 1, 1),
    opensAt: minutes(-120),
    closesAt: minutes(-60),
    advanceTop: 2,
    finalizedAt: minutes(-55),
  },
  {
    ...plain("k2", 2, 1),
    opensAt: minutes(-10),
    closesAt: minutes(35),
    advanceTop: 1,
  },
  { ...plain("k3", 3, 1), opensAt: minutes(60), closesAt: minutes(120) },
];
const result = (stageId: string, advanced: boolean): StageResult => ({
  stageId,
  score: 50,
  timeMs: 1000,
  rank: 1,
  entered: true,
  advanced,
});

describe("sequential stages (no windows)", () => {
  it("opens stage 4 first and keeps it until all five exercises are submitted", () => {
    expect(
      resolveContestStages(sequential, done(0), [], [], now).current,
    ).toMatchObject({ number: 4, start: 0, end: 5 });
    expect(
      resolveContestStages(sequential, done(4), [], [], now).current?.number,
    ).toBe(4);
    expect(
      resolveContestStages(sequential, done(5), [], [], now).current,
    ).toMatchObject({ number: 5, start: 5, end: 9 });
  });

  it("closes a stage when its own time runs out, even with exercises left", () => {
    const state = resolveContestStages(
      sequential,
      done(2),
      [attempt("s4", -1)],
      [],
      now,
    );
    expect(state.stages[0]).toMatchObject({ done: true, status: "completed" });
    expect(state.current?.number).toBe(5);
  });

  it("has no current stage once every stage is submitted or timed out", () => {
    const attempts = [attempt("s5", -5), attempt("s6", -1)];
    expect(
      resolveContestStages(sequential, done(5), attempts, [], now).current,
    ).toBeNull();
  });

  it("does not split ordinary contests into stages", () => {
    expect(resolveContestStages([], done(1), [], [], now).current).toBeNull();
  });
});

describe("knockout stages", () => {
  it("opens the next stage only for learners who advanced", () => {
    const passed = resolveContestStages(
      knockout,
      done(1, 3),
      [attempt("k1", -70)],
      [result("k1", true)],
      now,
    );
    expect(passed.stages.map((stage) => stage.status)).toEqual([
      "passed",
      "open",
      // Chặng 3 chưa biết ai được vào vì chặng 2 chưa chốt.
      "waiting",
    ]);
    expect(passed.current?.number).toBe(2);

    const out = resolveContestStages(
      knockout,
      done(1, 3),
      [attempt("k1", -70)],
      [result("k1", false)],
      now,
    );
    expect(out.stages.map((stage) => stage.status)).toEqual([
      "eliminated",
      "out",
      "out",
    ]);
    expect(out.current).toBeNull();
  });

  it("waits for the previous stage to be finalized before opening the next", () => {
    const unfinalized = knockout.map((stage) =>
      stage.id === "k1" ? { ...stage, finalizedAt: null } : stage,
    );
    const state = resolveContestStages(unfinalized, done(1, 3), [], [], now);
    expect(state.stages.map((stage) => stage.status)).toEqual([
      "awaiting",
      "waiting",
      "waiting",
    ]);
    expect(state.current).toBeNull();
  });

  it("marks a finished stage as awaiting results until it is finalized", () => {
    const state = resolveContestStages(
      knockout,
      done(2, 3),
      [attempt("k1", -70), attempt("k2", 20)],
      [result("k1", true)],
      now,
    );
    expect(state.stages[1].status).toBe("awaiting");
    expect(state.current).toBeNull();
  });

  it("closes a stage at its window end even if the learner never entered", () => {
    const later = now + 40 * 60000;
    const state = resolveContestStages(
      knockout,
      done(1, 3),
      [],
      [result("k1", true)],
      later,
    );
    expect(state.stages[1]).toMatchObject({ done: true, status: "awaiting" });
  });

  it("caps the stage timer at the window close and the attempt deadline", () => {
    const start = new Date(now);
    expect(stageDeadline(start, 30, minutes(1440))).toEqual(minutes(30));
    expect(stageDeadline(start, 30, minutes(10))).toEqual(minutes(10));
    expect(stageDeadline(start, 30, minutes(1440), minutes(20))).toEqual(
      minutes(20),
    );
  });

  it("finalizes once the window closes and grading is done, or after the grace period", () => {
    const stage = { closesAt: minutes(-1), finalizedAt: null };
    expect(isStageDue(stage, 0, now)).toBe(true);
    expect(isStageDue(stage, 2, now)).toBe(false);
    expect(isStageDue(stage, 2, now + FINALIZE_GRACE_MS)).toBe(true);
    expect(
      isStageDue({ closesAt: minutes(5), finalizedAt: null }, 0, now),
    ).toBe(false);
    expect(isStageDue({ ...stage, finalizedAt: minutes(0) }, 0, now)).toBe(
      false,
    );
  });
});

describe("ranking a stage", () => {
  const entrants = [
    { userId: "slow", score: 90, timeMs: 9000 },
    { userId: "absent", score: 0, timeMs: null },
    { userId: "fast", score: 90, timeMs: 5000 },
    { userId: "twin", score: 70, timeMs: 4000 },
    { userId: "twin2", score: 70, timeMs: 4000 },
    { userId: "zero", score: 0, timeMs: 1000 },
  ];

  it("sorts by score, then time, sharing ranks on exact ties and putting absentees last", () => {
    expect(
      rankStage(entrants, null).map((item) => [item.userId, item.rank]),
    ).toEqual([
      ["fast", 1],
      ["slow", 2],
      ["twin", 3],
      ["twin2", 3],
      ["zero", 5],
      ["absent", 6],
    ]);
  });

  it("advances the top N, including ties at the cutoff, and never absentees", () => {
    const advanced = (top: number | null) =>
      rankStage(entrants, top)
        .filter((item) => item.advanced)
        .map((item) => item.userId);
    expect(advanced(3)).toEqual(["fast", "slow", "twin", "twin2"]);
    expect(advanced(1)).toEqual(["fast"]);
    expect(advanced(99)).toEqual(["fast", "slow", "twin", "twin2", "zero"]);
    expect(advanced(null)).toHaveLength(6);
  });
});

describe("rounds", () => {
  it("adds up only the earlier stages of the same round", () => {
    const list = ["A", "A", "B", "B"].map((round) => ({ round }));
    expect(earlierInRound(list, 1)).toHaveLength(1);
    expect(earlierInRound(list, 2)).toHaveLength(0);
    expect(earlierInRound(list, 3)).toEqual([list[2]]);
    expect(earlierInRound([{ round: "" }, { round: "" }], 1)).toEqual([]);
  });

  it("ranks deeper rounds first, then round score, then time", () => {
    const rounds = [
      { number: 1, round: "A" },
      { number: 2, round: "A" },
      { number: 3, round: "B" },
    ];
    const row = (
      userId: string,
      stageNumber: number,
      totalScore: number,
      totalTimeMs: number | null,
    ) => ({ userId, stageNumber, totalScore, totalTimeMs });
    const ranked = rankOverall(
      [
        row("out", 2, 900, 10),
        row("win", 2, 100, 10),
        row("win", 3, 50, 5),
        row("slow", 2, 100, 10),
        row("slow", 3, 50, 9),
        // Được vào vòng B nhưng vắng mặt: chỉ tính tới vòng A.
        row("absent", 2, 300, 10),
        row("absent", 3, 0, null),
      ],
      rounds,
    );
    expect(ranked.map((item) => [item.userId, item.rank, item.round])).toEqual([
      ["win", 1, "B"],
      ["slow", 2, "B"],
      ["out", 3, "A"],
      ["absent", 4, "A"],
    ]);
  });
});
