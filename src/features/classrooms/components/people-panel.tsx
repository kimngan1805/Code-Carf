import { Hand, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LiveState } from "../live";
import { Avatar } from "./class-cover";

export function PeoplePanel({
  state,
  action,
}: {
  state: LiveState;
  action?: (person: LiveState["people"][number]) => React.ReactNode;
}) {
  const present = state.people.filter((item) => item.present);
  const rows = [...state.people].sort(
    (a, b) =>
      Number(b.handRaised && b.present) - Number(a.handRaised && a.present) ||
      Number(b.present) - Number(a.present),
  );
  return (
    <section aria-label="Người tham gia" className="space-y-3 p-1">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-bold">
          <Users className="size-4 text-primary" aria-hidden />
          Trong phòng
        </h2>
        <span className="rounded-full bg-success/15 px-3 py-1 text-xs font-bold text-success tabular-nums">
          {present.length}/{state.memberCount}
        </span>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">Chưa có ai vào.</p>
      ) : (
        <ul className="space-y-1">
          {rows.map((item) => (
            <li
              key={item.id}
              className={cn(
                "flex items-center gap-3 rounded-xl p-2",
                item.handRaised && item.present && "bg-accent/10",
                !item.present && "opacity-50",
              )}
            >
              <Avatar name={item.name} />
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                {item.name}
                {!item.present && (
                  <span className="block text-xs font-normal">Đã rời</span>
                )}
              </span>
              {item.handRaised && item.present && (
                <Hand
                  className="size-4 shrink-0 text-accent-strong motion-safe:animate-bounce"
                  aria-label="Đang giơ tay"
                />
              )}
              {action?.(item)}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
