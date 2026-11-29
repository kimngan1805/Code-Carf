"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize,
  Presentation as Screen,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { RoomMarkdown } from "@/features/rooms/components/room-markdown";
import { presentLessonAction, stopPresentingAction } from "../actions";
import type { Slide } from "../present/slides";
import { usePresentation } from "./use-presentation";

/** Slide bài học cả lớp cùng xem; giảng viên chuyển slide thì mọi máy chuyển theo. */
export function LessonStage({
  classroomId,
  present,
  teacher,
  refresh,
}: {
  classroomId: string;
  present: { roomId: string; step: number };
  teacher: boolean;
  refresh: () => Promise<void>;
}) {
  const lesson = usePresentation(classroomId, present.roomId);
  const box = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  // Máy giảng viên chuyển ngay, không chờ máy chủ trả lời.
  const [local, setLocal] = useState<{ roomId: string; step: number } | null>(
    null,
  );
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const waiting = useRef(0);
  const total = lesson?.slides.length ?? 0;
  const step = Math.min(
    teacher && local?.roomId === present.roomId ? local.step : present.step,
    Math.max(0, total - 1),
  );

  const go = (next: number) => {
    if (next < 0 || next >= total) return;
    setLocal({ roomId: present.roomId, step: next });
    waiting.current += 1;
    // Bấm nhanh nhiều lần vẫn gửi đúng thứ tự.
    queue.current = queue.current.then(async () => {
      waiting.current -= 1;
      if (waiting.current > 0) return;
      const result = await presentLessonAction(
        classroomId,
        present.roomId,
        next,
      ).catch(() => ({ error: "Mất kết nối, học viên chưa thấy slide này." }));
      setError(result.error ?? "");
    });
  };
  const keys = useRef(go);
  useEffect(() => {
    keys.current = go;
  });
  const at = useRef(step);
  useEffect(() => {
    at.current = step;
    scroller.current?.scrollTo({ top: 0 });
  }, [step, present.roomId]);
  useEffect(() => {
    if (!teacher) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      if (event.key === "ArrowRight" || event.key === "PageDown")
        keys.current(at.current + 1);
      else if (event.key === "ArrowLeft" || event.key === "PageUp")
        keys.current(at.current - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [teacher]);

  const slide = lesson?.slides[step];
  return (
    <div
      ref={box}
      role="region"
      aria-label="Bài đang trình chiếu"
      className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-background text-foreground"
    >
      <div className="flex items-center justify-between gap-3 border-b px-4 py-2">
        <p className="flex min-w-0 items-center gap-2 text-sm font-semibold">
          <Screen className="size-4 shrink-0 text-primary" aria-hidden />
          <span className="truncate">
            {lesson?.title ?? "Đang mở bài học..."}
          </span>
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Xem toàn màn hình"
            onClick={() =>
              void (
                document.fullscreenElement
                  ? document.exitFullscreen()
                  : box.current?.requestFullscreen?.()
              )?.catch(() => {})
            }
            className="grid size-9 place-items-center rounded-full hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Maximize className="size-4" aria-hidden />
          </button>
          {teacher && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={async () => {
                const result = await stopPresentingAction(classroomId);
                setError(result.error ?? "");
                setLocal(null);
                await refresh();
              }}
              className="rounded-full"
            >
              <X className="size-4" aria-hidden />
              Dừng chiếu
            </Button>
          )}
        </div>
      </div>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
        {slide && <SlideView slide={slide} roomId={present.roomId} />}
      </div>
      {error && (
        <p role="alert" className="px-4 py-1 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex items-center justify-center gap-4 border-t px-4 py-2">
        {teacher && (
          <button
            type="button"
            aria-label="Slide trước"
            disabled={step <= 0}
            onClick={() => go(step - 1)}
            className="grid size-11 place-items-center rounded-full bg-muted hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40"
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
        )}
        <p aria-live="polite" className="text-sm font-semibold tabular-nums">
          Slide {total ? step + 1 : 0}/{total}
        </p>
        {teacher && (
          <button
            type="button"
            aria-label="Slide sau"
            disabled={step >= total - 1}
            onClick={() => go(step + 1)}
            className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40"
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}

function SlideView({ slide, roomId }: { slide: Slide; roomId: string }) {
  if (slide.kind === "cover")
    return (
      <div className="grid min-h-full place-items-center bg-primary p-8 text-center text-primary-foreground">
        <div className="max-w-3xl space-y-4">
          <p className="text-sm font-semibold text-primary-foreground/80">
            Bài học
          </p>
          <h2 className="text-4xl font-bold sm:text-5xl">{slide.title}</h2>
          <p className="text-lg text-primary-foreground/85">{slide.text}</p>
        </div>
      </div>
    );
  if (slide.kind === "file") {
    const href = `/api/rooms/${encodeURIComponent(roomId)}/attachments/${encodeURIComponent(slide.fileId)}`;
    return slide.pdf ? (
      <iframe src={href} title={slide.title} className="size-full min-h-96" />
    ) : (
      <div className="grid min-h-full place-items-center p-8 text-center">
        <div className="space-y-4">
          <h2 className="text-2xl font-bold break-words">{slide.title}</h2>
          <Button asChild className="rounded-full">
            <a href={`${href}?download=1`}>
              <Download className="size-4" aria-hidden />
              Tải tài liệu
            </a>
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6 sm:p-10">
      {slide.kind === "exercise" && (
        <p className="text-sm font-bold text-accent-strong">Bài tập</p>
      )}
      <h2 className="text-3xl font-bold text-primary sm:text-4xl">
        {slide.title}
      </h2>
      {/* Chữ to để cả lớp đọc được từ xa. */}
      <div className="[&>div]:text-lg [&>div]:leading-9 sm:[&>div]:text-xl">
        <RoomMarkdown content={slide.text} />
      </div>
      {slide.kind === "exercise" && slide.questions.length > 0 && (
        <ol className="space-y-6">
          {slide.questions.map((question, index) => (
            <li key={index} className="space-y-3 rounded-2xl border-2 p-5">
              <p className="text-lg font-semibold">
                Câu {index + 1}. {question.prompt}
              </p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {question.options.map((option, at) => (
                  <li key={at} className="rounded-xl bg-muted px-4 py-2.5">
                    <b>{String.fromCharCode(65 + at)}.</b> {option}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
