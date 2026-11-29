import Link from "next/link";
import { ArrowRight, CircleCheck, Sailboat, Timer, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { RaceContestCard } from "../service";

/** Thẻ cuộc thi đua code, cùng kiểu với thẻ cuộc thi thường. */
export function RaceCard({ race }: { race: RaceContestCard }) {
  return (
    <article className="group flex h-full min-w-0 flex-col rounded-2xl border-2 border-border bg-background p-6 shadow-sm transition-all duration-200 hover:animate-card-float hover:border-primary hover:shadow-[6px_6px_0_0_var(--brand-blue)] focus-within:border-primary focus-within:shadow-[6px_6px_0_0_var(--brand-blue)] motion-reduce:transition-none motion-reduce:hover:animate-none">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">
            Luôn mở
          </span>
          {race.registered && (
            <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">
              <CircleCheck className="size-3.5" aria-hidden />
              Đã đăng ký
            </span>
          )}
        </div>
        <Sailboat className="size-6 text-accent-strong" aria-hidden />
      </div>
      <h2 className="mt-5 text-xl font-bold break-words text-primary">
        <Link href={race.href} className="focus-visible:outline-2">
          {race.title}
        </Link>
      </h2>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {race.tagline}
      </p>
      <ul className="mt-6 space-y-3 text-sm">
        <li className="flex items-center gap-2">
          <Users className="size-4 text-primary" aria-hidden />
          Cá nhân hoặc đội 2–4 người · {race.entrants} đã đăng ký
        </li>
        <li className="flex items-center gap-2">
          <Timer className="size-4 text-primary" aria-hidden />
          Đua tàu 3D, tối đa 5 phút, vào lúc nào cũng được
        </li>
      </ul>
      <div aria-hidden className="min-h-6 flex-1" />
      <Button
        asChild
        variant="outline"
        className="mt-auto w-full group-hover:border-primary group-hover:text-primary"
      >
        <Link href={race.href}>
          Xem chi tiết <ArrowRight className="size-4" aria-hidden />
        </Link>
      </Button>
    </article>
  );
}
