"use client";

import { useEffect, useState } from "react";
import type { Presentation } from "../present/service";

/** Tải nội dung mỗi khi giảng viên đổi bài; chuyển slide thì không tải lại. */
export function usePresentation(classroomId: string, roomId: string | null) {
  const [lesson, setLesson] = useState<Presentation | null>(null);
  useEffect(() => {
    if (!roomId) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    async function load() {
      try {
        const response = await fetch(
          `/api/classes/${encodeURIComponent(classroomId)}/present`,
          { cache: "no-store", signal: AbortSignal.timeout(10_000) },
        );
        if (!response.ok) throw new Error("present");
        const { data } = (await response.json()) as {
          data: Presentation | null;
        };
        if (stopped) return;
        if (data?.roomId === roomId) {
          setLesson(data);
          return;
        }
      } catch {
        // Thử lại bên dưới.
      }
      if (!stopped) timer = setTimeout(load, 1500);
    }
    void load();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [classroomId, roomId]);
  return lesson?.roomId === roomId ? lesson : null;
}
