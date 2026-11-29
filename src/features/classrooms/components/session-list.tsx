import { CalendarClock, MessageCircleQuestion, Users } from "lucide-react";
import { LiveBadge } from "./class-cover";

const date = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  weekday: "short",
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

const minutes = (from: Date, to: Date) =>
  Math.max(1, Math.round((+to - +from) / 60_000));

export function SessionList({
  sessions,
}: {
  sessions: {
    id: string;
    title: string;
    startedAt: Date;
    endedAt: Date | null;
    attended: number;
    polls: number;
  }[];
}) {
  if (sessions.length === 0)
    return (
      <p className="rounded-3xl border-2 border-dashed border-primary/20 p-8 text-center text-sm text-muted-foreground">
        Lớp chưa có buổi học nào.
      </p>
    );
  return (
    <ul className="space-y-3">
      {sessions.map((item) => (
        <li
          key={item.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-border/70 bg-background p-4"
        >
          <div className="min-w-0">
            <p className="font-semibold break-words">{item.title}</p>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarClock className="size-3.5" aria-hidden />
              {date.format(item.startedAt)}
              {item.endedAt &&
                ` · ${minutes(item.startedAt, item.endedAt)} phút`}
            </p>
          </div>
          <div className="flex items-center gap-4 text-sm font-semibold tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-4 text-primary" aria-hidden />
              {item.attended} người tham gia
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MessageCircleQuestion
                className="size-4 text-primary"
                aria-hidden
              />
              {item.polls} câu hỏi
            </span>
            {!item.endedAt && <LiveBadge />}
          </div>
        </li>
      ))}
    </ul>
  );
}
