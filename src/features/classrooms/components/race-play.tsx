"use client";

import { useEffect, useRef, useState } from "react";
import { Check, CloudLightning, Flag, Wind } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KeyInput } from "@/features/contests/components/key-input";
import { maskLength } from "@/features/quiz/keys";
import type { RaceState } from "../race/service";
import { useServerClock, type RaceAct } from "./use-race";

/** Khung trả lời của học viên, mỗi lần một câu. */
export function RacePlay({
  race,
  offset,
  act,
}: {
  race: RaceState;
  offset: number;
  act: RaceAct;
}) {
  const now = useServerClock(offset);
  const { mine, question } = race;
  if (!mine) return null;
  if (mine.finished)
    return (
      <div className="grid gap-2 p-6 text-center" role="status">
        <Flag className="mx-auto size-9 text-accent-strong" aria-hidden />
        <p className="text-xl font-bold">
          Tàu của {race.mine && race.mine.crew > 1 ? "đội" : "bạn"} đã cập bến!
        </p>
        <p className="text-sm text-muted-foreground">
          Đang chờ các bạn khác về đích.
        </p>
      </div>
    );
  if (!question) return null;
  return (
    <Ask
      key={mine.current}
      race={race}
      question={question}
      index={mine.current}
      streak={mine.streak}
      wait={Math.max(0, Math.ceil((mine.lockedUntil - now) / 1000))}
      act={act}
    />
  );
}

function Ask({
  race,
  question,
  index,
  streak,
  wait,
  act,
}: {
  race: RaceState;
  question: NonNullable<RaceState["question"]>;
  index: number;
  streak: number;
  wait: number;
  act: RaceAct;
}) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.querySelector("input")?.focus();
  }, []);
  async function send(given: string | number) {
    if (busy || wait > 0) return;
    setBusy(true);
    setNote("");
    const { right, error } = await act(race.id, {
      op: "answer",
      index,
      answer: given,
    });
    setBusy(false);
    if (error) setNote(error);
    else if (right === false) setValue("");
  }
  const blocked = busy || wait > 0;
  return (
    <div ref={box} className="space-y-3 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3 text-sm font-semibold">
        <p className="tabular-nums">
          Câu {index + 1}/{race.total}
          {race.mine?.lastBy && (
            <span className="ml-2 font-normal text-muted-foreground">
              {race.mine.lastBy} vừa trả lời
            </span>
          )}
        </p>
        {streak >= 2 && (
          <p className="flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-accent-foreground tabular-nums">
            {streak >= 3 ? (
              <Wind className="size-4" aria-hidden />
            ) : (
              <Check className="size-4" aria-hidden />
            )}
            {streak >= 3 ? "Căng buồm" : "Đúng liên tiếp"} ×{streak}
          </p>
        )}
      </div>
      <p className="font-semibold">{question.prompt}</p>
      {question.code && (
        <pre className="overflow-x-auto rounded-xl bg-foreground p-3 font-mono text-sm leading-6 text-primary-foreground">
          {question.code}
        </pre>
      )}
      {question.options ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {question.options.map((option, at) => (
            <button
              key={at}
              type="button"
              disabled={blocked}
              onClick={() => void send(at)}
              className="min-h-11 rounded-xl border-2 px-4 py-2 text-left text-sm font-semibold hover:border-primary hover:bg-secondary/30 focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
            >
              {option}
            </button>
          ))}
        </div>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (value) void send(value);
          }}
          className="flex flex-wrap items-start gap-3"
        >
          <div className="min-w-0 flex-1">
            <KeyInput
              mask={question.mask}
              value={value}
              onChange={setValue}
              label="Đáp án"
            />
          </div>
          <Button
            type="submit"
            size="lg"
            disabled={
              blocked || [...value].length !== maskLength(question.mask)
            }
            className="mt-1 rounded-full"
          >
            Giong buồm
          </Button>
        </form>
      )}
      <div aria-live="assertive" className="min-h-6 text-sm font-semibold">
        {wait > 0 ? (
          <p className="flex items-center gap-2 text-destructive">
            <CloudLightning className="size-4" aria-hidden />
            Chưa đúng, tàu gặp bão. Thử lại sau {wait} giây.
          </p>
        ) : (
          note && <p className="text-destructive">{note}</p>
        )}
      </div>
    </div>
  );
}
