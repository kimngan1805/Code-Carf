export const MAX_KEY_LENGTH = 80;

/** So key không phân biệt hoa thường và khoảng trắng, như gõ code `a*b` hay `a * b`. */
export const normalizeKey = (value: string) =>
  value.normalize("NFC").replace(/\s+/g, "").toLowerCase();

export const matchesKey = (given: unknown, keys: readonly string[]) =>
  typeof given === "string" &&
  normalizeKey(given) !== "" &&
  keys.some((key) => normalizeKey(key) === normalizeKey(given));

/** Khung ô trống gửi cho thí sinh: mỗi ký tự một gạch, giữ khoảng trắng. Không lộ nội dung key. */
export const keyMask = (keys: readonly string[]) =>
  keys.length ? keys[0].trim().replace(/\s+/g, " ").replace(/[^ ]/gu, "-") : "";

/** Số ký tự phải điền (không tính khoảng trắng). */
export const maskLength = (mask: string) => mask.replaceAll(" ", "").length;
