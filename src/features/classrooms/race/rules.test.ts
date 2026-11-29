import { describe, expect, it } from "vitest";
import { maskLength } from "@/features/quiz/keys";
import {
  BOT_COUNT,
  botAt,
  goalOf,
  isRight,
  move,
  publicQuestion,
  raceXp,
  rank,
  type RaceQuestion,
} from "./rules";
import { RACE_SETS } from "./sets";

const start = { current: 0, distance: 0, streak: 0 };

describe("code race rules", () => {
  it("reaches the goal sooner when every answer is right in a row", () => {
    let racer = { ...start, finished: false };
    while (!racer.finished) racer = move(racer, true, 10);
    expect(racer).toMatchObject({ current: 8, distance: goalOf(10) });
  });

  it("always reaches the goal by the last question", () => {
    let racer = { ...start, finished: false };
    for (let i = 0; i < 10; i++) racer = move(move(racer, false, 10), true, 10);
    expect(racer).toMatchObject({ current: 10, finished: true });
  });

  it("stays on the same question and loses the streak when wrong", () => {
    expect(move({ current: 3, distance: 35, streak: 3 }, false, 10)).toEqual({
      current: 3,
      distance: 35,
      streak: 0,
      finished: false,
    });
  });

  it("ranks by distance, then by who got there first", () => {
    const at = (ms: number) => new Date(ms);
    const racer = (id: string, distance: number, ms: number) => ({
      id,
      distance,
      movedAt: at(ms),
      finishedAt: distance === 100 ? at(ms) : null,
    });
    expect(
      rank([
        racer("a", 50, 1),
        racer("b", 100, 9),
        racer("c", 100, 5),
        racer("d", 50, 0),
      ]).map((item) => item.id),
    ).toEqual(["c", "b", "d", "a"]);
  });

  it("gives XP only to ships that moved", () => {
    expect([0, 1, 2, 3].map((place) => raceXp(place, 10))).toEqual([
      30, 20, 10, 5,
    ]);
    expect(raceXp(0, 0)).toBe(0);
  });

  it("never sends answers to students", () => {
    for (const { questions } of RACE_SETS)
      for (const question of questions) {
        expect(Object.keys(publicQuestion(question)).sort()).toEqual([
          "code",
          "mask",
          "options",
          "prompt",
        ]);
        if (question.kind === "key")
          expect(publicQuestion(question).mask).toMatch(/^[- ]+$/);
      }
  });

  it("has playable question sets", () => {
    for (const { questions } of RACE_SETS) {
      expect(questions).toHaveLength(10);
      for (const question of questions as RaceQuestion[]) {
        if (question.kind === "choose") {
          expect(new Set(question.options).size).toBe(4);
          expect(isRight(question, question.answer)).toBe(true);
          expect(isRight(question, (question.answer + 1) % 4)).toBe(false);
        } else {
          const length = maskLength(publicQuestion(question).mask);
          expect(length).toBeGreaterThan(0);
          expect(
            question.keys.some((key) => isRight(question, key.toLowerCase())),
          ).toBe(true);
        }
      }
    }
  });

  it("runs bot boats the same way for everyone, forward only, to the goal", () => {
    for (let index = 0; index < BOT_COUNT; index++) {
      let before = 0;
      for (let ms = 0; ms <= 480_000; ms += 1000) {
        const boat = botAt("cuoc-dua", index, 10, ms);
        expect(boat).toEqual(botAt("cuoc-dua", index, 10, ms));
        expect(boat.distance).toBeGreaterThanOrEqual(before);
        before = boat.distance;
      }
      expect(before).toBe(goalOf(10));
      expect(botAt("cuoc-dua", index, 10, 0).distance).toBe(0);
    }
  });

  it("leaves a steady student enough time to beat every bot", () => {
    for (let n = 0; n < 50; n++)
      for (let index = 0; index < BOT_COUNT; index++)
        expect(botAt(`dua-${n}`, index, 10, 45_000).finishMs).toBeNull();
  });
});
