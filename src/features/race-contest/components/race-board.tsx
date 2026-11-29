import { Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRaceTime } from "../catalog";
import type { RaceContestView } from "../service";

/** Thời gian tốt nhất của từng đội hình. */
export function RaceBoard({ view }: { view: RaceContestView }) {
  return (
    <section
      aria-label="Bảng xếp hạng"
      className="rounded-3xl border-2 bg-background p-6"
    >
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <Trophy className="size-5 text-accent-strong" aria-hidden />
        Bảng xếp hạng
      </h2>
      {view.board.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Chưa ai về đích. Hãy là người đầu tiên!
        </p>
      ) : (
        <ol className="mt-4 space-y-1">
          {view.board.map((item, index) => (
            <li
              key={item.id}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2",
                item.mine && "bg-secondary/50 font-semibold",
              )}
            >
              <span className="w-6 text-right font-bold text-primary tabular-nums">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate">{item.name}</span>
                {item.crew.length > 1 && (
                  <span className="block truncate text-xs font-normal text-muted-foreground">
                    {item.crew.join(", ")}
                  </span>
                )}
              </span>
              <span className="tabular-nums">{formatRaceTime(item.ms)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
