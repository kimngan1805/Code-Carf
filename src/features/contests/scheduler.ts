import { finalizeAllDueContests } from "./stage-repository";

const INTERVAL_MS = 10_000;
const holder = globalThis as { contestScheduler?: NodeJS.Timeout };

/**
 * Chốt chặng đúng giờ kể cả khi không ai mở trang. Trang thí sinh và quản trị vẫn tự chốt khi
 * được mở, nên máy chủ ngủ hay chạy nhiều bản cũng không sai kết quả.
 */
export function startContestScheduler() {
  if (holder.contestScheduler) clearInterval(holder.contestScheduler);
  let running = false;
  const timer = setInterval(() => {
    if (running) return;
    running = true;
    finalizeAllDueContests()
      .catch(() => undefined)
      .finally(() => {
        running = false;
      });
  }, INTERVAL_MS);
  timer.unref();
  holder.contestScheduler = timer;
}
