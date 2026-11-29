"use client";

import { useEffect, useState } from "react";
import { createEventReporter } from "../reporter";
import type { ViolationStatus } from "../rules";
import type { ProctoringEventInput } from "../schema";

export function useContestEvents(
  slug: string,
  enabled: boolean,
  initial: ViolationStatus,
) {
  const [status, setStatus] = useState(initial);
  const [lastEvent, setLastEvent] = useState<
    ProctoringEventInput["type"] | null
  >(null);
  const [connectionLost, setConnectionLost] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let stopped = false;
    let wasFullscreen = !!document.fullscreenElement;
    let lastLeaveAt = -Infinity;
    // Một nhịp chậm chưa phải mất kết nối; lỗi hai lần liền mới báo cho thí sinh.
    let failures = 0;
    function fail() {
      failures += 1;
      if (!stopped && failures >= 2) setConnectionLost(true);
    }
    const url = `/api/contests/${encodeURIComponent(slug)}/proctoring-events`;
    function acceptStatus(next: ViolationStatus) {
      if (stopped) return;
      failures = 0;
      setStatus((previous) =>
        next.violationCount < previous.violationCount
          ? previous
          : { ...next, flagged: previous.flagged || next.flagged },
      );
      setConnectionLost(false);
    }
    async function sync() {
      try {
        const response = await fetch(url, {
          cache: "no-store",
          signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) throw new Error("Status unavailable");
        acceptStatus((await response.json()).data);
      } catch {
        fail();
      }
    }
    const report = createEventReporter(async (event) => {
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(event),
          keepalive: true,
          signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) {
          void sync();
          return;
        }
        acceptStatus((await response.json()).data.status);
      } catch {
        fail();
      }
    });
    const reportLeave = (type: "TAB_SWITCH" | "FULLSCREEN_EXIT") => {
      // One action can trigger both visibility and fullscreen events.
      if (Date.now() - lastLeaveAt < 1000) return;
      lastLeaveAt = Date.now();
      setLastEvent(type);
      report(type);
    };
    // Tải lại trang cũng làm trang ẩn đi trong chốc lát, không phải chuyển tab.
    let unloadingAt = -Infinity;
    const onUnload = () => {
      unloadingAt = Date.now();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        if (Date.now() - unloadingAt < 1000) return;
        reportLeave("TAB_SWITCH");
      } else void sync();
    };
    const onPaste = (event: ClipboardEvent) => {
      setLastEvent("PASTE");
      report("PASTE", event.clipboardData?.getData("text").length ?? 0);
    };
    const onFullscreen = () => {
      const active = !!document.fullscreenElement;
      if (wasFullscreen && !active && document.visibilityState !== "hidden")
        reportLeave("FULLSCREEN_EXIT");
      wasFullscreen = active;
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("paste", onPaste, { capture: true });
    document.addEventListener("fullscreenchange", onFullscreen);
    void sync();
    const poll = window.setInterval(() => void sync(), 15000);
    return () => {
      stopped = true;
      window.clearInterval(poll);
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("paste", onPaste, { capture: true });
      document.removeEventListener("fullscreenchange", onFullscreen);
    };
  }, [slug, enabled]);
  return { status, lastEvent, connectionLost };
}
