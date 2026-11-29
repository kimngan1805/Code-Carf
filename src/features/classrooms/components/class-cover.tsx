import { Radio, School } from "lucide-react";
import { coverThemeClass } from "@/features/paths/cover-themes";
import { cn } from "@/lib/utils";

export function LiveBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-destructive px-3 py-1 text-xs font-bold text-primary-foreground",
        className,
      )}
    >
      <Radio className="size-3.5 motion-safe:animate-pulse" aria-hidden />
      Đang diễn ra
    </span>
  );
}

/** Dải màu đầu thẻ lớp, theo màu bìa của lộ trình. */
export function ClassCover({
  theme,
  live,
  className,
}: {
  theme: string;
  live?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-linear-to-br",
        coverThemeClass(theme),
        className,
      )}
    >
      <School
        aria-hidden
        className="absolute -right-5 -bottom-7 size-32 text-primary-foreground/20"
        strokeWidth={1.5}
      />
      {live && <LiveBadge className="absolute top-3 right-3" />}
    </div>
  );
}

export const initials = (name: string) =>
  name.trim().split(/\s+/).at(-1)?.slice(0, 1).toUpperCase() ?? "?";

export function Avatar({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full bg-secondary/60 text-sm font-bold text-primary",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Tiến độ"
      className="h-2 overflow-hidden rounded-full bg-muted"
    >
      <div
        className="h-full rounded-full bg-success transition-[width] duration-500"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}
