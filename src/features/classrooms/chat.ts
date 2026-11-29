export const CHAT_TOPIC = "chat";
export const MAX_CHAT = 500;

export type ChatMessage = {
  id: string;
  from: string;
  name: string;
  text: string;
  at: number;
};

/** Tin nhận qua kênh dữ liệu: người gửi lấy từ máy chủ họp, không tin phần thân tin. */
export function readChat(
  payload: Uint8Array,
  sender: { identity: string; name?: string } | undefined,
  now = Date.now(),
): ChatMessage | null {
  if (!sender) return null;
  try {
    const raw: unknown = JSON.parse(new TextDecoder().decode(payload));
    if (!raw || typeof raw !== "object") return null;
    const { id, text } = raw as Record<string, unknown>;
    if (typeof id !== "string" || typeof text !== "string" || !text.trim())
      return null;
    return {
      id: `${sender.identity}:${id.slice(0, 60)}`,
      from: sender.identity,
      name: sender.name || "Thành viên",
      text: text.slice(0, MAX_CHAT),
      at: now,
    };
  } catch {
    return null;
  }
}
