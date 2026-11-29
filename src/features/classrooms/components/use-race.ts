"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RaceState } from "../race/service";

const POLL_MS = 900;

export type RaceAct = (
  raceId: string,
  body: Record<string, unknown>,
) => Promise<{ right: boolean | null; error: string }>;

/** Hỏi cuộc đua liên tục khi đang mở; hết đua thì thưa lại. */
export function useRace(classroomId: string) {
  const [race, setRace] = useState<RaceState | null>(null);
  const [lost, setLost] = useState(false);
  const [offset, setOffset] = useState(0);
  const ticket = useRef(0);
  const failures = useRef(0);
  const url = `/api/classes/${encodeURIComponent(classroomId)}/race`;

  const take = useCallback((data: RaceState | null, sentAt: number) => {
    if (data) setOffset(data.now - (sentAt + Date.now()) / 2);
    setRace(data);
  }, []);
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    async function loop() {
      const mine = ++ticket.current;
      const sentAt = Date.now();
      let ended = false;
      try {
        const response = await fetch(url, {
          cache: "no-store",
          signal: AbortSignal.timeout(10_000),
        });
        if (!response.ok) throw new Error("race");
        const { data } = (await response.json()) as { data: RaceState | null };
        failures.current = 0;
        if (!stopped) setLost(false);
        ended = !!data?.ended;
        if (!stopped && mine === ticket.current) take(data, sentAt);
      } catch {
        failures.current += 1;
        if (!stopped && failures.current >= 2) setLost(true);
      }
      if (!stopped) timer = setTimeout(loop, ended ? 4000 : POLL_MS);
    }
    void loop();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [url, take]);

  /** Một thao tác của học viên; trạng thái mới trong câu trả lời được dùng ngay. */
  const act = useCallback<RaceAct>(
    async (raceId, body) => {
      const sentAt = Date.now();
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...body, raceId }),
          signal: AbortSignal.timeout(10_000),
        });
        const { data, error } = (await response.json()) as {
          data: { right: boolean | null; race: RaceState | null } | null;
          error: { message: string } | null;
        };
        if (!data)
          return { right: null, error: error?.message ?? "Chưa gửi được." };
        // Câu hỏi thăm gửi trước thao tác này không được ghi đè trạng thái mới.
        ticket.current += 1;
        take(data.race, sentAt);
        return { right: data.right, error: "" };
      } catch {
        return { right: null, error: "Mất kết nối. Vui lòng thử lại." };
      }
    },
    [url, take],
  );
  return { race, lost, offset, act };
}

/** Giờ máy chủ, cập nhật 5 lần mỗi giây. */
export function useServerClock(offset: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(timer);
  }, []);
  return now + offset;
}
