"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocalDraft } from "@/hooks/use-local-draft";
import { cn } from "@/lib/utils";
import { draftKey } from "../clock";
import type { ContestDraftInput } from "../draft-schema";
import type {
  ContestSubmissionResult,
  ContestWorkspaceData,
} from "../workspace";
import { KeyInput } from "./key-input";
import { CodeText } from "./code-text";
import { ContestSubmissionDialog } from "./contest-submission-dialog";

type Exercise = ContestWorkspaceData["exercises"][number];

const letter = (index: number) => String.fromCharCode(65 + index);

function readAnswers(raw: string, questions: Exercise["quizQuestions"]) {
  let list: unknown = [];
  try {
    list = JSON.parse(raw);
  } catch {
    list = [];
  }
  return questions.map(({ mask }, index): number | string => {
    const value: unknown = Array.isArray(list) ? list[index] : undefined;
    if (mask) return typeof value === "string" ? value : "";
    return Number.isInteger(value) ? (value as number) : -1;
  });
}

/**
 * Bài trắc nghiệm trong phòng thi: chọn đáp án từng câu, nộp một lần. Câu trả lời được lưu
 * trên trình duyệt và gửi lên máy chủ như bản nháp, nên hết giờ chặng vẫn được tự nộp.
 * Đáp án đúng không hiện trong lúc thi.
 */
export function ContestQuizPanel({
  exercise,
  data,
  closed,
  submitted,
  isLast,
  onSubmitted,
  onSnapshot,
}: {
  exercise: Exercise;
  data: ContestWorkspaceData;
  closed: boolean;
  submitted: boolean;
  isLast: boolean;
  onSubmitted: (result: ContestSubmissionResult) => void;
  onSnapshot: (snapshot: ContestDraftInput) => void;
}) {
  const router = useRouter();
  const questions = exercise.quizQuestions;
  const { source, setSource } = useLocalDraft(
    draftKey(data.userId, data.contest.id, exercise.id, "cpp"),
    "[]",
  );
  const answers = readAnswers(source, questions);
  const answered = answers.filter((value) =>
    typeof value === "string" ? value !== "" : value >= 0,
  ).length;
  const [pending, setPending] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const inFlight = useRef(false);
  const locked = closed || submitted || pending;

  useEffect(() => {
    if (!closed)
      onSnapshot({ exerciseId: exercise.id, source, language: "cpp" });
  }, [closed, source, exercise.id, onSnapshot]);

  function choose(question: number, option: number | string) {
    if (locked) return;
    const next = answers.map((value, index) =>
      index === question ? option : value,
    );
    setSource(JSON.stringify(next));
  }

  async function submit() {
    if (inFlight.current || closed || submitted) return;
    inFlight.current = true;
    setPending(true);
    setError("");
    try {
      const response = await fetch(
        `/api/contests/${encodeURIComponent(data.contest.slug)}/submissions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ exerciseId: exercise.id, answers }),
        },
      );
      const result = await response.json();
      if (result.error?.code === "EXERCISE_ALREADY_SUBMITTED") {
        setFeedback(result.error.message);
        router.refresh();
        return;
      }
      if (!response.ok)
        throw new Error(result.error?.message ?? "Không thể nộp bài.");
      onSubmitted(result.data);
      setFeedback(result.data.feedback);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Mất kết nối. Vui lòng thử lại.",
      );
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <section
      aria-label="Câu hỏi"
      className="space-y-4 rounded-2xl border bg-background p-5 sm:p-6"
    >
      <ol className="space-y-4">
        {questions.map((question, index) => (
          <li key={question.id} className="rounded-2xl border-2 p-4 sm:p-5">
            <fieldset disabled={locked}>
              <legend className="flex w-full gap-3 font-semibold">
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand-sky-light/70 text-xs font-bold text-primary">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 pt-0.5">
                  <CodeText text={question.prompt} />
                </span>
              </legend>
              {question.mask ? (
                <div className="mt-4">
                  <KeyInput
                    mask={question.mask}
                    value={String(answers[index])}
                    onChange={(value) => choose(index, value)}
                    label={`Câu ${index + 1}`}
                  />
                </div>
              ) : (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {question.options.map((option, optionIndex) => {
                    const chosen = answers[index] === optionIndex;
                    return (
                      <label
                        key={optionIndex}
                        className={cn(
                          "flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring",
                          chosen
                            ? "border-primary bg-secondary/30"
                            : "border-border hover:border-primary/40",
                          locked && "cursor-default",
                        )}
                      >
                        <input
                          type="radio"
                          name={`${exercise.id}-q-${index}`}
                          checked={chosen}
                          onChange={() => choose(index, optionIndex)}
                          className="sr-only"
                        />
                        <span
                          aria-hidden
                          className={cn(
                            "grid size-7 shrink-0 place-items-center rounded-full border-2 text-xs font-bold",
                            chosen
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border text-muted-foreground",
                          )}
                        >
                          {letter(optionIndex)}
                        </span>
                        <span className="min-w-0 font-mono break-words whitespace-pre-wrap">
                          {option}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </fieldset>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Check className="size-4" aria-hidden />
          Đã trả lời {answered}/{questions.length} câu · tự lưu, hết giờ sẽ tự
          nộp
        </p>
        <Button
          onClick={() => {
            if (isLast || answered < questions.length) setConfirming(true);
            else void submit();
          }}
          disabled={locked}
        >
          <Send className="size-4" aria-hidden />
          {pending
            ? "Đang nộp..."
            : submitted
              ? "Đã nộp bài"
              : isLast
                ? "Nộp bài"
                : "Nộp bài và sang bài tiếp theo"}
        </Button>
      </div>
      {answered < questions.length && (
        <p className="text-xs text-muted-foreground">
          Câu bỏ trống không được điểm.
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}
      {feedback && (
        <p
          role="status"
          className="rounded-xl bg-secondary/40 p-3 text-sm text-primary"
        >
          {feedback}
        </p>
      )}
      <ContestSubmissionDialog
        open={confirming && !closed && !submitted}
        stage={data.stage?.number}
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          void submit();
        }}
      />
    </section>
  );
}
