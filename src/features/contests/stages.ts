/** Định nghĩa một chặng của cuộc thi theo hành trình (bảng ContestStage). */
export type StageDefinition = {
  id: string;
  /** Số chặng hiển thị cho thí sinh, vd. 4 = "Chặng 4". */
  number: number;
  name: string;
  /** Vòng của chặng, vd. "Vòng loại". */
  round: string;
  exerciseCount: number;
  durationMinutes: number;
  /** Khung giờ chung của chặng; null = mở theo lịch cả cuộc thi, làm lần lượt. */
  opensAt: Date | null;
  closesAt: Date | null;
  /** Lấy top N vào chặng sau; null = ai đủ điều kiện cũng đi tiếp. */
  advanceTop: number | null;
  finalizedAt: Date | null;
};

/** Mốc thời gian của thí sinh ở một chặng (bảng ContestStageAttempt). */
export type StageAttempt = {
  stageId: string;
  startedAt: Date;
  deadlineAt: Date;
};

/** Kết quả đã chốt của thí sinh ở một chặng (bảng ContestStageResult). */
export type StageResult = {
  stageId: string;
  score: number;
  timeMs: number | null;
  rank: number;
  entered: boolean;
  advanced: boolean;
  /** Điểm và thời gian cộng dồn từ đầu vòng đến hết chặng này. */
  totalScore?: number;
  totalTimeMs?: number | null;
};

/**
 * - `open`: đang trong khung giờ, thí sinh được vào và chưa làm xong.
 * - `upcoming`: thí sinh đủ điều kiện, chưa tới giờ mở.
 * - `waiting`: chưa biết có được vào không vì chặng trước chưa chốt kết quả.
 * - `awaiting`: đã làm xong hoặc đã đóng khung giờ, đang chờ chốt kết quả.
 * - `completed`: chặng không có khung giờ (thi lần lượt) đã làm xong.
 * - `passed` / `eliminated`: đã chốt, đi tiếp hay dừng lại.
 * - `out`: đã dừng ở một chặng trước.
 */
export type StageStatus =
  | "open"
  | "upcoming"
  | "waiting"
  | "awaiting"
  | "completed"
  | "passed"
  | "eliminated"
  | "out";

export type ContestStage = StageDefinition & {
  /** Vị trí đề (theo thứ tự) thuộc chặng: [start, end). */
  start: number;
  end: number;
  attempt: StageAttempt | null;
  result: StageResult | null;
  /** Đã nộp đủ bài của chặng, hết giờ chặng, hoặc khung giờ đã đóng. */
  done: boolean;
  status: StageStatus;
};

/**
 * Đề của cuộc thi xếp lần lượt theo các chặng (theo `number`), mỗi chặng gồm `exerciseCount`
 * bài. Thể thức đấu loại: chặng đầu mở cho mọi thí sinh đã đăng ký, chặng sau chỉ mở cho người
 * đi tiếp ở chặng trước (sau khi chặng trước đã chốt). Chặng không có khung giờ thì làm lần lượt
 * như trước: xong chặng này mở chặng sau. `current` là chặng thí sinh đang được làm.
 */
export function resolveContestStages(
  stages: StageDefinition[],
  submittedInOrder: boolean[],
  attempts: StageAttempt[],
  results: StageResult[],
  now: number,
) {
  let start = 0;
  let previous: ContestStage | null = null;
  const resolved: ContestStage[] = [];
  for (const stage of [...stages].sort((a, b) => a.number - b.number)) {
    const end = Math.min(start + stage.exerciseCount, submittedInOrder.length);
    const attempt = attempts.find((item) => item.stageId === stage.id) ?? null;
    const result = results.find((item) => item.stageId === stage.id) ?? null;
    const done =
      submittedInOrder.slice(start, end).every(Boolean) ||
      (!!attempt && +attempt.deadlineAt <= now) ||
      (!!stage.closesAt && +stage.closesAt <= now);
    const status = stageStatus(stage, previous, { attempt, result, done }, now);
    const item: ContestStage = {
      ...stage,
      start,
      end,
      attempt,
      result,
      done,
      status,
    };
    resolved.push(item);
    previous = item;
    start = end;
  }
  return {
    stages: resolved,
    current: resolved.find((stage) => stage.status === "open") ?? null,
  };
}

function stageStatus(
  stage: StageDefinition,
  previous: ContestStage | null,
  own: {
    attempt: StageAttempt | null;
    result: StageResult | null;
    done: boolean;
  },
  now: number,
): StageStatus {
  if (own.result) return own.result.advanced ? "passed" : "eliminated";
  // Chặng đã chốt mà không có tên trong kết quả: bị truất quyền hoặc vào sau khi chốt.
  if (stage.finalizedAt) return "out";
  if (previous) {
    if (previous.status === "eliminated" || previous.status === "out")
      return "out";
    const eligible =
      previous.status === "passed" ||
      (previous.status === "completed" && !previous.closesAt);
    if (!eligible) return "waiting";
  }
  if (stage.opensAt && now < +stage.opensAt) return "upcoming";
  if (own.done) return stage.closesAt ? "awaiting" : "completed";
  return "open";
}

/** Hạn chót khi thí sinh vào chặng: đủ thời lượng chặng nhưng không quá giờ đóng chặng và hạn cả lượt thi. */
export function stageDeadline(
  startedAt: Date,
  durationMinutes: number,
  attemptDeadline: Date,
  closesAt: Date | null = null,
) {
  return new Date(
    Math.min(
      +startedAt + durationMinutes * 60000,
      +attemptDeadline,
      closesAt ? +closesAt : Infinity,
    ),
  );
}

/** Đợi bài đang chấm tối đa chừng này sau giờ đóng chặng rồi mới chốt. */
export const FINALIZE_GRACE_MS = 5 * 60_000;

/** Chặng đã tới lúc chốt: khung giờ đã đóng, và không còn bài đang chấm (hoặc đã quá thời gian chờ). */
export function isStageDue(
  stage: { closesAt: Date | null; finalizedAt: Date | null },
  gradingCount: number,
  now: number,
) {
  if (stage.finalizedAt || !stage.closesAt || now < +stage.closesAt)
    return false;
  return gradingCount === 0 || now >= +stage.closesAt + FINALIZE_GRACE_MS;
}

export type StageEntrant = {
  userId: string;
  score: number;
  /** Thời gian làm chặng; null khi không vào thi. */
  timeMs: number | null;
};

/**
 * Xếp hạng một chặng: điểm cao trước, bằng điểm thì làm nhanh hơn trước; bằng cả hai thì cùng
 * hạng. Người không vào thi xếp cuối, cùng một hạng. Có top N thì chỉ người đã vào thi và có
 * hạng ≤ N đi tiếp (bằng điểm ở ranh giới thì cùng đi tiếp); không đặt N thì mọi người đi tiếp.
 */
export function rankStage<T extends StageEntrant>(
  entrants: T[],
  advanceTop: number | null,
) {
  const sorted = [...entrants].sort((a, b) => {
    if ((a.timeMs === null) !== (b.timeMs === null))
      return a.timeMs === null ? 1 : -1;
    if (a.timeMs === null) return 0;
    return b.score - a.score || a.timeMs - b.timeMs! || 0;
  });
  let rank = 0;
  return sorted.map((entrant, index) => {
    const prev = sorted[index - 1];
    const tied =
      !!prev &&
      (prev.timeMs === null) === (entrant.timeMs === null) &&
      (entrant.timeMs === null ||
        (prev.score === entrant.score && prev.timeMs === entrant.timeMs));
    if (!tied) rank = index + 1;
    const entered = entrant.timeMs !== null;
    return {
      ...entrant,
      rank,
      entered,
      advanced: advanceTop === null ? true : entered && rank <= advanceTop,
    };
  });
}

/**
 * Các chặng đứng trước `index` và cùng vòng (liền kề nhau). Điểm xếp hạng của một chặng là tổng
 * điểm từ chặng đầu vòng; sang vòng mới thì tính lại từ 0.
 */
export function earlierInRound<T extends { round: string }>(
  stages: T[],
  index: number,
) {
  const round = stages[index]?.round;
  if (!round) return [];
  let first = index;
  while (first > 0 && stages[first - 1].round === round) first -= 1;
  return stages.slice(first, index);
}

export type FinalRankInput = {
  userId: string;
  stageNumber: number;
  totalScore: number;
  totalTimeMs: number | null;
};

/**
 * Xếp hạng chung cuộc: ai vào sâu hơn (vòng sau) đứng trên; cùng vòng thì theo điểm cộng dồn của
 * vòng, rồi thời gian. `rounds` là vòng của từng chặng theo thứ tự; người vắng cả vòng không tính
 * là đã vào vòng đó.
 */
export function rankOverall(
  results: FinalRankInput[],
  rounds: { number: number; round: string }[],
) {
  const order = [...new Set(rounds.map((item) => item.round))];
  const roundOf = new Map(rounds.map((item) => [item.number, item.round]));
  const best = new Map<string, FinalRankInput & { depth: number }>();
  for (const result of results) {
    const depth = order.indexOf(roundOf.get(result.stageNumber) ?? "");
    if (depth < 0) continue;
    if (result.totalTimeMs === null && depth > 0) continue;
    const current = best.get(result.userId);
    if (
      !current ||
      depth > current.depth ||
      (depth === current.depth && result.stageNumber > current.stageNumber)
    )
      best.set(result.userId, { ...result, depth });
  }
  const sorted = [...best.values()].sort(
    (a, b) =>
      b.depth - a.depth ||
      b.totalScore - a.totalScore ||
      (a.totalTimeMs ?? Infinity) - (b.totalTimeMs ?? Infinity) ||
      0,
  );
  let rank = 0;
  return sorted.map((item, index) => {
    const prev = sorted[index - 1];
    const tied =
      prev &&
      prev.depth === item.depth &&
      prev.totalScore === item.totalScore &&
      prev.totalTimeMs === item.totalTimeMs;
    if (!tied) rank = index + 1;
    return { ...item, rank, round: order[item.depth] };
  });
}
