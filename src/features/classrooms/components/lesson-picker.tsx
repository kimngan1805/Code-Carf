"use client";

import { useState } from "react";
import { Presentation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActionNotice } from "@/features/admin/components/notice";
import { presentLessonAction } from "../actions";
import type { PresentableLesson } from "../present/service";

/** Các bài của lộ trình để giảng viên chọn chiếu. */
export function LessonPicker({
  classroomId,
  lessons,
  current,
  onPicked,
}: {
  classroomId: string;
  lessons: PresentableLesson[];
  current: string | null;
  onPicked: () => Promise<void>;
}) {
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  if (lessons.length === 0)
    return (
      <p className="p-2 text-sm text-muted-foreground">
        Lộ trình của lớp chưa có bài học nào được công bố.
      </p>
    );
  return (
    <div className="space-y-3 p-1">
      <ActionNotice error={error} message="" />
      <ol className="space-y-2">
        {lessons.map((lesson) => (
          <li
            key={lesson.id}
            className="flex items-center gap-3 rounded-xl border-2 p-3"
          >
            <span className="w-6 text-right text-sm font-bold text-primary tabular-nums">
              {lesson.position}
            </span>
            <span className="min-w-0 flex-1 text-sm font-semibold break-words">
              {lesson.title}
            </span>
            <Button
              type="button"
              size="sm"
              variant={current === lesson.id ? "secondary" : "default"}
              disabled={!!pending || current === lesson.id}
              aria-label={`Chiếu bài ${lesson.title}`}
              onClick={async () => {
                setPending(lesson.id);
                const result = await presentLessonAction(
                  classroomId,
                  lesson.id,
                  0,
                ).catch(() => ({ error: "Mất kết nối. Vui lòng thử lại." }));
                setError(result.error ?? "");
                await onPicked();
                setPending("");
              }}
              className="rounded-full"
            >
              <Presentation className="size-4" aria-hidden />
              {current === lesson.id ? "Đang chiếu" : "Chiếu"}
            </Button>
          </li>
        ))}
      </ol>
    </div>
  );
}
