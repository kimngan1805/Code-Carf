import { cn } from "@/lib/utils";
import type { StagePhase } from "../contest-read";

const PHASES: Record<StagePhase, { label: string; tone: string }> = {
  draft: { label: "Bản nháp", tone: "bg-muted text-muted-foreground" },
  upcoming: { label: "Chưa mở", tone: "bg-brand-sky-light/50 text-primary" },
  open: { label: "Đang mở", tone: "bg-success/15 text-success" },
  grading: { label: "Đang chốt", tone: "bg-warning/15 text-warning" },
  done: { label: "Đã chốt", tone: "bg-primary/10 text-primary" },
};

export function StagePhaseBadge({ phase }: { phase: StagePhase }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        PHASES[phase].tone,
      )}
    >
      {phase === "open" && (
        <span
          aria-hidden
          className="size-2 animate-pulse rounded-full bg-success"
        />
      )}
      {PHASES[phase].label}
    </span>
  );
}
