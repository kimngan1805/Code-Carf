import { expect, it } from "vitest";
import {
  createCode,
  isPresent,
  memberState,
  normalizeCode,
  parseEmails,
  tally,
} from "./rules";

it("creates readable six-character codes", () => {
  for (let i = 0; i < 200; i++)
    expect(createCode()).toMatch(/^[A-HJKMNP-Z2-9]{6}$/);
  expect(normalizeCode(" k7m-2qx ")).toBe("K7M2QX");
  expect(normalizeCode(undefined)).toBe("");
});

it("splits pasted emails, drops repeats and reports invalid ones", () => {
  expect(parseEmails("A@x.vn, b@x.vn;\n a@X.vn\nsai")).toEqual({
    emails: ["a@x.vn", "b@x.vn"],
    invalid: ["sai"],
  });
});

it("labels progress", () => {
  expect(memberState(0, 12)).toBe("new");
  expect(memberState(3, 12)).toBe("active");
  expect(memberState(12, 12)).toBe("done");
  expect(memberState(0, 0)).toBe("new");
});

it("counts votes and presence", () => {
  expect(
    tally(["a", "b"], [{ option: 1 }, { option: 1 }, { option: 9 }]),
  ).toEqual([0, 2]);
  expect(isPresent(new Date(0), 10_000)).toBe(true);
  expect(isPresent(new Date(0), 30_000)).toBe(false);
});
