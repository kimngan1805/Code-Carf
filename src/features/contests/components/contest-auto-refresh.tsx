"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Tự làm mới trang khi trạng thái cuộc thi đổi (mở, gia hạn, chốt chặng, truất quyền...). */
export function ContestAutoRefresh({
  slug,
  intervalMs = 4000,
}: {
  slug: string;
  intervalMs?: number;
}) {
  const router = useRouter();
  useEffect(() => {
    let version: string | null = null;
    let stopped = false;
    let running = false;
    async function check() {
      if (running || stopped || document.visibilityState === "hidden") return;
      running = true;
      try {
        const response = await fetch(
          `/api/contests/${encodeURIComponent(slug)}/pulse`,
          { cache: "no-store" },
        );
        if (!response.ok) return;
        const next = (await response.json()).data.version as string;
        if (stopped) return;
        if (version !== null && next !== version) router.refresh();
        version = next;
      } catch {
        // Mất mạng tạm thời: lần sau hỏi lại.
      } finally {
        running = false;
      }
    }
    void check();
    const timer = window.setInterval(check, intervalMs);
    document.addEventListener("visibilitychange", check);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [slug, intervalMs, router]);
  return null;
}
