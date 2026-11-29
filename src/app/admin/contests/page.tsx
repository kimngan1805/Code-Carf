import Link from "next/link";
import { ChevronRight, Trophy } from "lucide-react";
import {
  contestStatusLabel,
  listStagedContests,
} from "@/features/admin/contest-read";
import { formatContestDate } from "@/features/contests/time";

export const metadata = { title: "Tổ chức cuộc thi · Code Carf" };

export default async function AdminContestsPage() {
  const contests = await listStagedContests();
  const now = new Date().getTime();
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Ban tổ chức
        </p>
        <h1 className="text-2xl font-bold text-primary">Tổ chức cuộc thi</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Soạn đề, xếp lịch, xuất bản, quản lý thí sinh và điều hành từng chặng.
        </p>
      </div>
      {contests.length === 0 ? (
        <p className="rounded-2xl border bg-background p-6 text-sm text-muted-foreground">
          Chưa có cuộc thi nào chia theo chặng.
        </p>
      ) : (
        <ul className="space-y-4">
          {contests.map((contest) => (
            <li key={contest.slug}>
              <Link
                href={`/admin/contests/${contest.slug}`}
                className="group block rounded-3xl border-2 border-primary/25 bg-background p-6 transition-all hover:border-primary hover:shadow-[6px_6px_0_0_var(--brand-blue)] focus-visible:outline-2 focus-visible:outline-ring"
              >
                <div className="flex items-start gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent/15 text-accent-strong">
                    <Trophy className="size-6" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold break-words">
                        {contest.title}
                      </h2>
                      <span className="rounded-full bg-secondary/50 px-2.5 py-0.5 text-xs font-semibold text-primary">
                        {contestStatusLabel({ ...contest, now })}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {contest.description}
                    </p>
                    <p className="mt-3 text-sm font-semibold text-primary">
                      {contest.stageCount} chặng ({contest.finalizedCount} đã
                      chốt) · {contest.exerciseCount} bài ·{" "}
                      {contest.participantCount} thí sinh
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatContestDate(contest.examStartsAt)} –{" "}
                      {formatContestDate(contest.examEndsAt)}
                    </p>
                  </div>
                  <ChevronRight
                    className="mt-3 size-5 text-muted-foreground transition-transform group-hover:translate-x-1"
                    aria-hidden
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
