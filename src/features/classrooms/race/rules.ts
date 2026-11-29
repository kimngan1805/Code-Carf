import { keyMask, matchesKey } from "@/features/quiz/keys";

export type RaceQuestion = {
  prompt: string;
  code?: string;
  explanation: string;
} & (
  | { kind: "choose"; options: string[]; answer: number }
  | { kind: "key"; keys: string[] }
);

export const STEP = 10;
/** Từ câu đúng thứ ba liên tiếp, tàu căng buồm và đi xa hơn. */
export const TURBO_STEP = 15;
export const TURBO_STREAK = 3;
export const LOCK_MS = 4000;
/** Đủ để mọi máy trong lớp kịp thấy cuộc đua trước khi đếm 3, 2, 1. */
export const COUNTDOWN_MS = 8000;
export const RACE_MINUTES = [3, 5, 8] as const;

/** Đúng hết mọi câu thì chắc chắn tới đích, đúng liên tiếp thì tới sớm hơn. */
export const goalOf = (total: number) => total * STEP;

export const isRight = (question: RaceQuestion, given: unknown) =>
  question.kind === "choose"
    ? given === question.answer
    : matchesKey(given, question.keys);

export function move(
  racer: { current: number; distance: number; streak: number },
  right: boolean,
  total: number,
) {
  if (!right) return { ...racer, streak: 0, finished: false };
  const streak = racer.streak + 1;
  const goal = goalOf(total);
  const distance = Math.min(
    goal,
    racer.distance + (streak >= TURBO_STREAK ? TURBO_STEP : STEP),
  );
  return {
    current: racer.current + 1,
    distance,
    streak,
    finished: distance >= goal,
  };
}

export const TEAM_SIZES = [1, 2, 3, 4] as const;
export const BOT_COUNT = 3;
export const TEAM_NAME_MAX = 24;

type Standing = {
  id: string;
  distance: number;
  movedAt: Date;
  finishedAt: Date | null;
};

/** Đi xa hơn đứng trên; bằng nhau thì ai tới đó trước đứng trên. */
export const rank = <T extends Standing>(racers: readonly T[]) =>
  [...racers].sort(
    (a, b) =>
      b.distance - a.distance ||
      +(a.finishedAt ?? a.movedAt) - +(b.finishedAt ?? b.movedAt) ||
      a.id.localeCompare(b.id),
  );

/** Chưa trả lời đúng câu nào thì không có XP. */
export const raceXp = (place: number, distance: number) =>
  distance === 0 ? 0 : ([30, 20, 10][place] ?? 5);

/** Phần câu hỏi gửi cho học viên, không kèm đáp án. */
export const publicQuestion = (question: RaceQuestion) => ({
  prompt: question.prompt,
  code: question.code ?? null,
  options: question.kind === "choose" ? question.options : null,
  mask: question.kind === "key" ? keyMask(question.keys) : "",
});

export const answerText = (question: RaceQuestion) =>
  question.kind === "choose"
    ? question.options[question.answer]
    : question.keys[0];

/* ---------- Đội máy ---------- */

/** Số giả ngẫu nhiên 0..1 cố định theo chuỗi, để mọi máy thấy cùng một cuộc đua. */
export function seeded(key: string) {
  let value = 2166136261;
  for (const char of key)
    value = Math.imul(value ^ char.charCodeAt(0), 16777619) >>> 0;
  value ^= value >>> 15;
  value = Math.imul(value, 2246822519) >>> 0;
  return ((value ^ (value >>> 13)) >>> 0) / 4294967296;
}

const BOTS = [
  { name: "Máy Cá Voi", pace: 11_000, miss: 0.1 },
  { name: "Máy Sao Biển", pace: 15_000, miss: 0.2 },
  { name: "Máy Rùa Con", pace: 20_000, miss: 0.3 },
];

/**
 * Vị trí của một đội máy sau `elapsed` mili giây. Máy theo đúng luật của người: đúng liên tiếp
 * thì căng buồm, sai thì đứng chờ rồi làm lại.
 */
export function botAt(
  raceId: string,
  index: number,
  total: number,
  elapsed: number,
) {
  const bot = BOTS[index];
  let boat = { current: 0, distance: 0, streak: 0 };
  let at = 0;
  let movedMs = 0;
  let stuckUntil = 0;
  let finishMs: number | null = null;
  for (let turn = 0; turn < 200 && finishMs === null; turn++) {
    const roll = seeded(`${raceId}-${index}-${turn}`);
    const think = bot.pace * (0.7 + 0.6 * seeded(`${roll}-${index}`));
    at += think;
    if (at > elapsed) break;
    const right = roll >= bot.miss;
    const next = move(boat, right, total);
    boat = next;
    if (right) movedMs = at;
    else {
      stuckUntil = at + LOCK_MS;
      at += LOCK_MS;
    }
    if (next.finished) finishMs = at;
  }
  return {
    id: `bot-${index}`,
    name: bot.name,
    distance: boat.distance,
    streak: boat.streak,
    stuck: stuckUntil > elapsed,
    movedMs,
    finishMs,
  };
}
