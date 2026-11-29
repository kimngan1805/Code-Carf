"use client";

import { useState } from "react";
import { Check, UserMinus } from "lucide-react";
import { ConfirmButton } from "@/features/admin/components/confirm-button";
import { cn } from "@/lib/utils";
import { removeStudentAction } from "../actions";
import type { MemberState } from "../state-labels";
import type { OwnClass } from "../service";
import { Avatar, ProgressBar } from "./class-cover";

const STATE: Record<MemberState, { label: string; className: string }> = {
  done: { label: "Hoàn thành", className: "bg-success/15 text-success" },
  active: { label: "Đang học", className: "bg-secondary/40 text-primary" },
  new: { label: "Chưa bắt đầu", className: "bg-warning/15 text-warning" },
};

const FILTERS: [MemberState | "all", string][] = [
  ["all", "Tất cả"],
  ["active", "Đang học"],
  ["new", "Chưa bắt đầu"],
  ["done", "Hoàn thành"],
];

/** Bảng tiến độ: mỗi ô vuông là một bài học của lộ trình. */
export function ProgressTable({
  classroomId,
  rooms,
  members,
}: {
  classroomId: string;
  rooms: OwnClass["rooms"];
  members: OwnClass["members"];
}) {
  const [filter, setFilter] = useState<MemberState | "all">("all");
  const shown = members
    .filter((item) => filter === "all" || item.state === filter)
    .sort((a, b) => b.percent - a.percent || b.weeklyXp - a.weeklyXp);
  return (
    <section aria-label="Học viên và tiến độ" className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map(([key, label]) => {
          const count =
            key === "all"
              ? members.length
              : members.filter((item) => item.state === key).length;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={cn(
                "rounded-full border-2 px-3 py-1 text-xs font-semibold tabular-nums focus-visible:outline-2 focus-visible:outline-ring",
                filter === key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-primary/15 text-primary hover:border-primary/40",
              )}
            >
              {label} · {count}
            </button>
          );
        })}
      </div>
      {shown.length === 0 ? (
        <p className="rounded-3xl border-2 border-dashed border-primary/20 p-8 text-center text-sm text-muted-foreground">
          {members.length === 0
            ? "Lớp chưa có học viên. Đưa mã lớp hoặc thêm bằng email."
            : "Không có học viên ở nhóm này."}
        </p>
      ) : (
        <ul className="space-y-3">
          {shown.map((item) => (
            <li
              key={item.id}
              className="grid items-center gap-x-5 gap-y-3 rounded-2xl border-2 bg-background p-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.5fr)_auto] border-border/70"
            >
              <div className="flex min-w-0 items-center gap-3">
                <Avatar name={item.name} className="size-11" />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{item.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {item.email}
                  </p>
                  <span
                    className={cn(
                      "mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-bold",
                      STATE[item.state].className,
                    )}
                  >
                    {STATE[item.state].label}
                  </span>
                </div>
              </div>
              <div className="min-w-0 space-y-2">
                <div className="flex items-baseline justify-between gap-2 text-xs tabular-nums">
                  <span className="font-semibold">
                    {item.completed}/{rooms.length} bài · {item.percent}%
                  </span>
                  <span className="text-muted-foreground">
                    +{item.weeklyXp} XP tuần · chuỗi {item.streak} ngày
                  </span>
                </div>
                <ProgressBar value={item.percent} />
                <ol aria-hidden className="flex flex-wrap gap-1">
                  {rooms.map((room) => {
                    const done = item.done.includes(room.id);
                    return (
                      <li
                        key={room.id}
                        title={room.title}
                        className={cn(
                          "grid size-5 place-items-center rounded-md text-[10px] font-bold",
                          done
                            ? "bg-success text-success-foreground"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {done ? <Check className="size-3" /> : room.position}
                      </li>
                    );
                  })}
                </ol>
              </div>
              <ConfirmButton
                variant="ghost"
                size="sm"
                danger
                title="Mời học viên ra khỏi lớp?"
                description={`${item.name} không còn thấy lớp này. Tiến độ học trên lộ trình vẫn giữ nguyên.`}
                confirmLabel="Mời ra"
                action={() => removeStudentAction(classroomId, item.id)}
                aria-label={`Mời ${item.name} ra khỏi lớp`}
              >
                <UserMinus className="size-4" aria-hidden />
              </ConfirmButton>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
