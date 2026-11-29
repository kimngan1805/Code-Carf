import { expect, it } from "vitest";
import { SCENES } from "./scene-tag";
import { info as cave } from "./worlds/cave-info";
import { info as dam, INFLOW } from "./worlds/dam-info";
import { info as forest, SENSORS } from "./worlds/forest-info";
import { info as plaza } from "./worlds/plaza-info";
import { info as temple } from "./worlds/temple-info";
import { info as volcano, lavaTimes, MAP } from "./worlds/volcano-info";
import { info as warehouse, segment } from "./worlds/warehouse-info";

const all = [forest, dam, temple, cave, plaza, warehouse, volcano];

it("covers every stage and gives every clue text, so WebGL is never required", () => {
  expect(all).toHaveLength(SCENES.length - 1);
  for (const info of all) {
    const ids = info.clues.map((clue) => clue.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(info.clues.every((clue) => clue.text && clue.label)).toBe(true);
    for (const { min, max, start } of info.controls)
      expect(start >= min && start <= max).toBe(true);
  }
});

it("spells out every sensor reading and inflow", () => {
  for (const sensor of SENSORS)
    expect(forest.clues.find((clue) => clue.id === sensor.id)?.text).toContain(
      `${sensor.smoke} ppm`,
    );
  INFLOW.forEach((value, index) =>
    expect(dam.clues[index].text).toContain(`${value} m`),
  );
});

it("spreads lava around cliffs, minute by minute", () => {
  const times = lavaTimes(MAP);
  expect(times[4][0]).toBe(0);
  expect(times[0][0]).toBe(6);
  expect(times[2][5]).toBeGreaterThan(7);
  expect(times[0][4]).toBe(Infinity);
});

it("reads a crate segment from either end", () => {
  expect(segment([3, 6])).toEqual({ from: 3, to: 6, kg: 11 });
  expect(segment([6, 3])).toEqual(segment([3, 6]));
});
