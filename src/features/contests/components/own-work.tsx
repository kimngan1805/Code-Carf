import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OwnStageWork } from "../own-work";
import { CodeText } from "./code-text";

const letter = (index: number) => String.fromCharCode(65 + index);

/** Xem lại bài làm, đáp án và giải thích của những chặng đã chốt. */
export function OwnWork({ stages }: { stages: OwnStageWork[] }) {
  if (stages.length === 0) return null;
  return (
    <section
      aria-labelledby="own-work-title"
      className="space-y-3 rounded-2xl border bg-background p-5 sm:p-6"
    >
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-accent-strong uppercase">
          Xem lại
        </p>
        <h2 id="own-work-title" className="text-xl font-bold">
          Bài làm của bạn
        </h2>
      </div>
      {[...stages].reverse().map((stage) => (
        <details key={stage.number} className="group rounded-xl border">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 font-semibold focus-visible:outline-2 focus-visible:outline-ring">
            <span>
              Chặng {stage.number} · {stage.name}
            </span>
            <span className="flex items-center gap-2 text-sm text-primary tabular-nums">
              {stage.score} điểm
              <ChevronDown
                className="size-4 transition-transform group-open:rotate-180"
                aria-hidden
              />
            </span>
          </summary>
          <div className="space-y-5 border-t p-4">
            {stage.exercises.map((exercise) => (
              <article key={exercise.id} className="space-y-3">
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="font-semibold">{exercise.title}</h3>
                  <p className="text-sm tabular-nums">
                    {exercise.submitted
                      ? `${exercise.score}/${exercise.maxScore} điểm${exercise.autoSubmitted ? " (tự nộp)" : ""}`
                      : "Chưa nộp, 0 điểm"}
                  </p>
                </div>
                {exercise.feedback && (
                  <p className="text-sm text-muted-foreground">
                    {exercise.feedback}
                  </p>
                )}
                {exercise.source && (
                  <pre className="max-h-96 overflow-auto rounded-xl bg-muted p-4 font-mono text-xs leading-5">
                    {exercise.source}
                  </pre>
                )}
                {exercise.questions.length > 0 && (
                  <ol className="space-y-3">
                    {exercise.questions.map((question, index) => {
                      const right = question.chosen === question.answer;
                      return (
                        <li
                          key={index}
                          className={cn(
                            "rounded-xl border-l-4 bg-muted/40 p-3 text-sm",
                            right ? "border-l-success" : "border-l-destructive",
                          )}
                        >
                          <div className="flex gap-2 font-medium">
                            {right ? (
                              <Check
                                className="mt-0.5 size-4 shrink-0 text-success"
                                aria-label="Đúng"
                              />
                            ) : (
                              <X
                                className="mt-0.5 size-4 shrink-0 text-destructive"
                                aria-label="Sai"
                              />
                            )}
                            <CodeText text={question.prompt} />
                          </div>
                          <p className="mt-2">
                            {question.keys.length > 0
                              ? question.typed
                                ? `Bạn điền: ${question.typed} `
                                : "Bạn bỏ trống. "
                              : question.chosen < 0
                                ? "Bạn bỏ trống. "
                                : `Bạn chọn ${letter(question.chosen)}. ${question.options[question.chosen] ?? ""} `}
                          </p>
                          {!right && (
                            <p className="font-semibold text-success">
                              Đáp án:{" "}
                              {question.keys[0] ??
                                `${letter(question.answer)}. ${question.options[question.answer]}`}
                            </p>
                          )}
                          {question.explanation && (
                            <p className="mt-1 text-muted-foreground">
                              {question.explanation}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                )}
              </article>
            ))}
          </div>
        </details>
      ))}
    </section>
  );
}
