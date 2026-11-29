"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LiveState } from "../live";

const POLL_MS = 2500;
/** Đang chiếu bài thì hỏi dày hơn để slide của cả lớp chạy theo giảng viên. */
const PRESENT_POLL_MS = 1000;

/** Hỏi trạng thái buổi học vài giây một lần; `undefined` = đang tải, `null` = đã kết thúc. */
export function useLive(classroomId: string) {
  const [state, setState] = useState<LiveState | null | undefined>(undefined);
  const [lost, setLost] = useState(false);
  const failures = useRef(0);
  // Chỉ nhận câu trả lời mới nhất, phản hồi đến muộn không ghi đè trạng thái mới.
  const ticket = useRef(0);
  const presenting = useRef(false);
  const refresh = useCallback(async () => {
    const mine = ++ticket.current;
    try {
      const response = await fetch(
        `/api/classes/${encodeURIComponent(classroomId)}/live`,
        { cache: "no-store", signal: AbortSignal.timeout(10_000) },
      );
      if (response.status === 404) {
        if (mine === ticket.current) setState(null);
        return;
      }
      if (!response.ok) throw new Error("live");
      const { data } = await response.json();
      if (mine !== ticket.current) return;
      failures.current = 0;
      setLost(false);
      presenting.current = !!data?.present;
      setState(data);
    } catch {
      failures.current += 1;
      if (failures.current >= 2) setLost(true);
    }
  }, [classroomId]);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    async function loop() {
      await refresh();
      if (!stopped)
        timer = setTimeout(
          loop,
          presenting.current ? PRESENT_POLL_MS : POLL_MS,
        );
    }
    void loop();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [refresh]);
  return { state, lost, refresh };
}
