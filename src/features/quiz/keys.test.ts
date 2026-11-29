import { expect, it } from "vitest";
import { keyMask, maskLength, matchesKey } from "./keys";

it("masks every character but keeps spaces", () => {
  expect(keyMask(["a * b"])).toBe("- - -");
  expect(keyMask(["-12345"])).toBe("------");
  expect(maskLength(keyMask(["int& x"]))).toBe(5);
  expect(keyMask([])).toBe("");
});

it("ignores case and spacing but nothing else", () => {
  expect(matchesKey(" A*B ", ["a * b"])).toBe(true);
  expect(matchesKey("void f(int &x)", ["void f(int& x)"])).toBe(true);
  expect(matchesKey("a / b", ["a * b"])).toBe(false);
  expect(matchesKey("   ", ["a * b"])).toBe(false);
  expect(matchesKey(0, ["0"])).toBe(false);
});
