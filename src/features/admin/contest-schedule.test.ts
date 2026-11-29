import { describe, expect, it } from "vitest";
import {
  publishChecklist,
  pushLaterStages,
  quickSchedule,
} from "./contest-schedule";

const base = Date.UTC(2026, 10, 30, 12);
const at = (minutes: number) => new Date(base + minutes * 60_000);
const stage = (number: number, round: string, open: number, close: number) => ({
  number,
  round,
  opensAt: at(open),
  closesAt: at(close),
  durationMinutes: 10,
  advanceTop: null as number | null,
});
const stages = [
  stage(1, "A", 0, 30),
  stage(2, "A", 40, 70),
  { ...stage(3, "B", 80, 110) },
];

describe("quickSchedule", () => {
  const options = {
    firstOpensAt: at(5),
    windowMinutes: 20,
    gapMinutes: 5,
    durationMinutes: 15,
  };
  it("chains every stage with the gap", () => {
    const next = quickSchedule(stages, { ...options, dayPerRound: false });
    expect(next.map((item) => item.opensAt)).toEqual([at(5), at(30), at(55)]);
    expect(next[2].closesAt).toEqual(at(75));
    expect(next[0].durationMinutes).toBe(15);
  });
  it("starts each round on the next day at the same hour", () => {
    const next = quickSchedule(stages, { ...options, dayPerRound: true });
    expect(next[2].opensAt).toEqual(at(5 + 24 * 60));
  });
});

it("pushes only the later stages that would overlap", () => {
  const late = [{ ...stages[0], closesAt: at(45) }, stages[1], stages[2]];
  const next = pushLaterStages(late, 0);
  expect(next[1].opensAt).toEqual(at(45));
  expect(next[1].closesAt).toEqual(at(75));
  expect(next[2]).toBe(stages[2]);
});

describe("publishChecklist", () => {
  const contest = {
    title: "T",
    description: "D",
    startsAt: at(-100),
    endsAt: at(-5),
  };
  const ready = stages.map((item, index) => ({
    ...item,
    advanceTop: index === 1 ? 5 : null,
    exercises: [{ kind: "CODE", title: "x", ready: true }],
  }));
  const failed = (...args: Parameters<typeof publishChecklist>) =>
    publishChecklist(...args)
      .filter((item) => !item.ok)
      .map((item) => item.label);
  it("passes a complete contest", () => {
    expect(failed(contest, ready, "judge0", +at(-10))).toEqual([]);
  });
  it("reports each missing piece", () => {
    const broken = [
      { ...ready[0], opensAt: at(-20) },
      { ...ready[1], opensAt: at(10), advanceTop: null },
      { ...ready[2], exercises: [] },
    ];
    expect(
      failed({ ...contest, title: " " }, broken, "mock", +at(-10)),
    ).toEqual([
      "Tên và giới thiệu cuộc thi",
      "3 chặng đều có đề",
      "Lịch các chặng nối tiếp nhau",
      "Chặng 1 mở ở tương lai",
      "Thời gian đăng ký đóng trước khi thi",
      "Cuối mỗi vòng có số người đi tiếp",
      "Bộ chấm code sẵn sàng",
    ]);
  });
});
