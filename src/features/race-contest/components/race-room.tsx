"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { RaceView } from "@/features/classrooms/components/race-view";
import { launchRaceContestAction } from "../actions";
import { raceHref } from "../catalog";

const never = () => () => undefined;

/** Phòng đua toàn màn hình của cuộc thi. */
export function RaceRoom({ slug, title }: { slug: string; title: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const mounted = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, []);
  if (!mounted) return null;
  const back = () => {
    router.push(raceHref(slug));
    router.refresh();
  };
  return createPortal(
    <div
      role="region"
      aria-label="Phòng đua"
      className="fixed inset-0 z-45 flex flex-col gap-3 bg-foreground p-3 text-primary-foreground"
    >
      <header className="flex items-center justify-between gap-3 px-1">
        <h1 className="truncate text-base font-bold sm:text-lg">{title}</h1>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={back}
          className="rounded-full"
        >
          Thoát
        </Button>
      </header>
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-primary-foreground p-2 text-center text-sm text-destructive"
        >
          {error}
        </p>
      )}
      <RaceView
        url={`/api/races/${encodeURIComponent(slug)}`}
        teacher={false}
        onClose={back}
        onEnded={async () => undefined}
        closeLabel="Về cuộc thi"
        onAgain={async () => {
          const result = await launchRaceContestAction(slug);
          setError(result.error ?? "");
        }}
      />
    </div>,
    document.body,
  );
}
