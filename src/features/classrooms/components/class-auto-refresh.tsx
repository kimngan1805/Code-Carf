"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Trang lớp tự cập nhật (buổi học mới, bảng tin, tiến độ) khi đang được xem. */
export function ClassAutoRefresh({ seconds = 10 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [router, seconds]);
  return null;
}
