import { expect, it } from "vitest";
import {
  hasPrivateIsland,
  TREASURE_ISLAND_EXERCISES,
} from "../../../../prisma/seed-treasure-island";
import {
  CARGO,
  LIMIT_KG,
  MAX_LEAN_KG,
  startLoading,
  swap,
  toggleDock,
  weigh,
} from "./hai-au-data";
import { splitScene } from "./scene-tag";

// Đề thật không có trong kho mã công khai nên CI bỏ qua các kiểm tra này.
const withContent = it.skipIf(!hasPrivateIsland);
const exercise = TREASURE_ISLAND_EXERCISES[0];
const questions = exercise.kind === "QUIZ" ? exercise.questions : [];
const answer = (index: number) =>
  questions[index].keys[0] ?? questions[index].options[questions[index].answer];
const lean = (loading: ReturnType<typeof startLoading>) => {
  const { port, starboard } = weigh(loading);
  return Math.abs(port - starboard);
};

withContent("links the stage 1 prompt to its scene and hides the tag", () => {
  const { scene, text } = splitScene(exercise.prompt);
  expect(scene).toBe("hai-au");
  expect(text).not.toContain("canh-3d");
  expect(splitScene("<!-- canh-3d: la --> Đề").scene).toBeNull();
});

withContent("keeps the numeric answers in step with the scene data", () => {
  const { total } = weigh(startLoading());
  const tons = CARGO.reduce((sum, item) => sum + Math.trunc(item.kg / 1000), 0);
  expect(answer(0)).toBe(String(tons));
  expect(answer(1).replace(/\s/g, "")).toBe(
    `${total}kg,quátải${total - LIMIT_KG}kg`,
  );
  const lost = [...CARGO].sort((a, b) => (b.kg % 1000) - (a.kg % 1000));
  expect(answer(2)).toBe(lost[0].id);
  expect(answer(6)).toBe(String(((total * 2 + 32768) % 65536) - 32768));
});

withContent(
  "has exactly one acceptable option in the two loading puzzles",
  () => {
    const start = startLoading();
    const balanced = questions[7].options.filter((option) => {
      const [a, b] = option.split(" với ");
      return lean(swap(start, a, b)) <= MAX_LEAN_KG;
    });
    expect(balanced).toEqual([answer(7)]);
    const fits = CARGO.filter(({ id }) => {
      const next = toggleDock(start, id);
      return weigh(next).total <= LIMIT_KG && lean(next) <= MAX_LEAN_KG;
    });
    expect(fits.map((item) => item.id)).toEqual([answer(8)]);
  },
);

it("puts an unloaded container back in a free slot", () => {
  const start = startLoading();
  expect(toggleDock(toggleDock(start, "A3"), "A3")).toEqual(start);
});
