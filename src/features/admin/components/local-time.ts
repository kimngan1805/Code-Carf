/** Giờ Việt Nam (UTC+7, không đổi giờ theo mùa) cho ô datetime-local. */
const VN_OFFSET_MS = 7 * 3_600_000;

export function toLocalInput(iso: string | null) {
  if (!iso) return "";
  return new Date(+new Date(iso) + VN_OFFSET_MS).toISOString().slice(0, 16);
}

/** Giữ nguyên mốc cũ (tới giây) khi người dùng không đổi ô nhập. */
export function fromLocalInput(value: string, original: string | null = null) {
  if (original && value === toLocalInput(original)) return original;
  return value ? new Date(`${value}:00+07:00`).toISOString() : "";
}

export const fieldClass =
  "h-10 w-full rounded-xl border-2 border-input bg-background px-3 text-sm tabular-nums focus-visible:border-primary focus-visible:outline-none disabled:bg-muted disabled:opacity-70";
