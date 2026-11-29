import { expect, it } from "vitest";
import { sampleContests } from "@/features/contest-showcase/catalog";
import { isContestVisible, isSampleShown, SHOWN_SAMPLES } from "./visibility";

it("shows five sample contests, each of a different type and not ended", () => {
  const shown = sampleContests().filter((item) => isSampleShown(item.slug));
  expect(shown.map((item) => item.slug).sort()).toEqual(
    [...SHOWN_SAMPLES].sort(),
  );
  expect(new Set(shown.map((item) => item.profile.type)).size).toBe(5);
  expect(shown.every((item) => item.phase !== "ended")).toBe(true);
});

it("keeps other contests hidden and never registers samples", () => {
  expect(isSampleShown("git-moi-ngay")).toBe(false);
  expect(SHOWN_SAMPLES.some(isContestVisible)).toBe(false);
  expect(isContestVisible("dao-kho-bau-cpp")).toBe(true);
});
