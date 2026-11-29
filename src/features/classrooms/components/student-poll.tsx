"use client";

import { useState } from "react";
import { Hourglass } from "lucide-react";
import { ActionNotice } from "@/features/admin/components/notice";
import { useContestAction } from "@/features/admin/components/use-action";
import { cn } from "@/lib/utils";
import { votePollAction } from "../actions";
import type { LiveState } from "../live";
import { PollChart } from "./poll-chart";

/** Học viên trả lời câu hỏi của giảng viên; kết quả chỉ hiện khi câu hỏi đã đóng. */
export function StudentPoll({
  state,
  refresh,
}: {
  state: LiveState;
  refresh: () => Promise<void>;
}) {
  const { poll } = state;
  const { pending, error, run } = useContestAction();
  const [choosing, setChoosing] = useState<{
    poll: string;
    option: number;
  } | null>(null);
  const mine =
    choosing && choosing.poll === poll?.id ? choosing.option : poll?.mine;
  return (
    <section
      aria-label="Câu hỏi của giảng viên"
      aria-live="polite"
      className="space-y-4 p-1"
    >
      {!poll ? (
        <div className="space-y-2 py-12 text-center text-muted-foreground">
          <Hourglass className="mx-auto size-9 text-primary/50" aria-hidden />
          <p className="text-sm">Câu hỏi của giảng viên sẽ hiện ở đây.</p>
        </div>
      ) : (
        <>
          <p className="text-xs font-bold tracking-wide text-accent-strong uppercase">
            {poll.closed ? "Kết quả" : "Câu hỏi đang mở"}
          </p>
          <h2 className="text-lg font-bold break-words sm:text-xl">
            {poll.question}
          </h2>
          {poll.counts ? (
            <>
              <PollChart
                options={poll.options}
                counts={poll.counts}
                answer={poll.answer}
                mine={poll.mine}
              />
              {poll.answer !== null && (
                <p
                  className={cn(
                    "font-semibold",
                    poll.mine === poll.answer
                      ? "text-success"
                      : "text-muted-foreground",
                  )}
                >
                  {poll.mine === poll.answer
                    ? "Bạn trả lời đúng!"
                    : poll.mine === null
                      ? "Bạn chưa trả lời câu này."
                      : "Chưa đúng, xem lại đáp án phía trên nhé."}
                </p>
              )}
            </>
          ) : (
            <>
              <div role="radiogroup" className="grid gap-2.5">
                {poll.options.map((option, index) => (
                  <button
                    key={index}
                    type="button"
                    role="radio"
                    aria-checked={mine === index}
                    disabled={pending}
                    onClick={async () => {
                      setChoosing({ poll: poll.id, option: index });
                      await run(() => votePollAction(poll.id, index));
                      await refresh();
                      setChoosing(null);
                    }}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl border-2 p-4 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                      mine === index
                        ? "border-primary bg-secondary/30"
                        : "border-border hover:border-primary/40",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-full border-2 text-xs font-bold",
                        mine === index
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-muted-foreground",
                      )}
                    >
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="break-words">{option}</span>
                  </button>
                ))}
              </div>
              <p className="text-sm text-muted-foreground tabular-nums">
                {poll.voted} người đã trả lời.{" "}
                {mine !== null &&
                  mine !== undefined &&
                  "Bạn đổi được đến khi giảng viên đóng câu hỏi."}
              </p>
            </>
          )}
        </>
      )}
      <ActionNotice error={error} message="" />
    </section>
  );
}
