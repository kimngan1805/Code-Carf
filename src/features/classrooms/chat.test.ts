import { expect, it } from "vitest";
import { readChat } from "./chat";

const encode = (value: unknown) =>
  new TextEncoder().encode(
    typeof value === "string" ? value : JSON.stringify(value),
  );
const an = { identity: "u1", name: "An" };

it("takes the sender from the meeting server, not from the message", () => {
  expect(
    readChat(
      encode({ id: "m", text: "chào", name: "Giảng viên", from: "gv" }),
      an,
      5,
    ),
  ).toEqual({ id: "u1:m", from: "u1", name: "An", text: "chào", at: 5 });
});

it("drops malformed or anonymous messages and cuts long ones", () => {
  expect(readChat(encode("không phải json"), an)).toBeNull();
  expect(readChat(encode({ id: "m", text: "  " }), an)).toBeNull();
  expect(readChat(encode({ id: "m", text: "x" }), undefined)).toBeNull();
  expect(
    readChat(encode({ id: "m", text: "x".repeat(900) }), an)?.text,
  ).toHaveLength(500);
});
