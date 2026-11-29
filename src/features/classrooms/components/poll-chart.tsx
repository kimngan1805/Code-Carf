import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** Biểu đồ phiếu: cột dài theo phần trăm, đánh dấu đáp án đúng và lựa chọn của mình. */
export function PollChart({
  options,
  counts,
  answer,
  mine,
}: {
  options: string[];
  counts: number[];
  answer: number | null;
  mine?: number | null;
}) {
  const total = counts.reduce((sum, value) => sum + value, 0);
  return (
    <ul className="space-y-2.5">
      {options.map((option, index) => {
        const percent = total ? Math.round((counts[index] / total) * 100) : 0;
        const correct = answer === index;
        return (
          <li
            key={index}
            className={cn(
              "relative overflow-hidden rounded-2xl border-2 p-3.5",
              correct ? "border-success" : "border-border",
            )}
          >
            <div
              aria-hidden
              className={cn(
                "absolute inset-y-0 left-0 transition-[width] duration-500",
                correct ? "bg-success/20" : "bg-secondary/40",
              )}
              style={{ width: `${percent}%` }}
            />
            <div className="relative flex items-center justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2 font-semibold">
                <span className="text-primary">
                  {String.fromCharCode(65 + index)}.
                </span>
                <span className="break-words">{option}</span>
                {correct && (
                  <Check
                    className="size-4 shrink-0 text-success"
                    aria-label="Đáp án đúng"
                  />
                )}
                {mine === index && (
                  <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-[11px] text-primary-foreground">
                    Bạn chọn
                  </span>
                )}
              </span>
              <span className="shrink-0 font-bold tabular-nums">
                {counts[index]} · {percent}%
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
