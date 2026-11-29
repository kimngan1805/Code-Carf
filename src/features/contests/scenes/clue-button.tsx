import { cn } from "@/lib/utils";

export function ClueButton({
  label,
  color,
  active,
  seen,
  onClick,
}: {
  label: string;
  color?: string;
  active: boolean;
  seen: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 rounded-lg border-2 px-3 py-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring",
        active ? "border-primary bg-secondary/40" : "hover:border-primary/40",
        !seen && !active && "border-dashed",
      )}
    >
      {color && (
        <span
          aria-hidden
          className="size-3 rounded-sm"
          style={{ background: color }}
        />
      )}
      {label}
    </button>
  );
}
