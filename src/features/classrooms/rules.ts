import { randomInt } from "node:crypto";
import type { MemberState } from "./state-labels";

/** Bỏ các ký tự dễ đọc nhầm (0/O, 1/I/L) để đọc mã trước lớp không sai. */
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const CODE_LENGTH = 6;
export const createCode = () =>
  Array.from(
    { length: CODE_LENGTH },
    () => ALPHABET[randomInt(ALPHABET.length)],
  ).join("");

export const normalizeCode = (value: unknown) =>
  typeof value === "string"
    ? value.replace(/[^a-z0-9]/gi, "").toUpperCase()
    : "";

/** Tách danh sách email dán vào: xuống dòng, dấu phẩy, chấm phẩy hay khoảng trắng đều được. */
export function parseEmails(text: string) {
  const seen = new Set<string>();
  const invalid: string[] = [];
  for (const raw of text.split(/[\s,;]+/)) {
    const email = raw.trim().toLowerCase();
    if (!email) continue;
    if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) seen.add(email);
    else invalid.push(raw.trim());
  }
  return { emails: [...seen], invalid };
}

export const memberState = (completed: number, total: number): MemberState =>
  total > 0 && completed >= total ? "done" : completed > 0 ? "active" : "new";

/** Đang trong phòng: còn gửi tín hiệu trong khoảng này (trang tự hỏi lại vài giây một lần). */
export const PRESENT_MS = 20_000;
export const isPresent = (lastSeenAt: Date, now = Date.now()) =>
  now - +lastSeenAt < PRESENT_MS;

/** Số phiếu từng lựa chọn. */
export function tally(options: readonly string[], votes: { option: number }[]) {
  const counts = options.map(() => 0);
  for (const { option } of votes)
    if (option >= 0 && option < counts.length) counts[option] += 1;
  return counts;
}
