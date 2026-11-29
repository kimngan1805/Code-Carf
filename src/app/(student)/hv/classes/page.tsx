import Link from "next/link";
import { redirect } from "next/navigation";
import { School, Users } from "lucide-react";
import { ClassAutoRefresh } from "@/features/classrooms/components/class-auto-refresh";
import {
  ClassCover,
  ProgressBar,
} from "@/features/classrooms/components/class-cover";
import { JoinClass } from "@/features/classrooms/components/join-class";
import { listJoinedClasses } from "@/features/classrooms/service";
import { AppError } from "@/lib/errors";

export const metadata = { title: "Lớp học · Code Carf" };

export default async function StudentClassesPage() {
  const classes = await listJoinedClasses().catch((error) => {
    if (error instanceof AppError && error.status === 403)
      redirect("/forbidden");
    throw error;
  });
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <ClassAutoRefresh seconds={15} />
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">
            Không gian lớp học
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Lớp của bạn
          </h1>
        </div>
        <JoinClass />
      </header>
      {classes.length === 0 ? (
        <section className="rounded-3xl border-2 border-dashed border-primary/25 p-12 text-center">
          <School className="mx-auto size-12 text-primary/50" aria-hidden />
          <p className="mt-3 font-semibold">Bạn chưa ở lớp nào</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Nhập mã giảng viên đưa, hoặc đăng ký lộ trình đang mở lớp.
          </p>
        </section>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {classes.map((item) => {
            const percent = item.total
              ? Math.round((item.completed / item.total) * 100)
              : 0;
            return (
              <li key={item.id}>
                <Link
                  href={`/hv/classes/${item.id}`}
                  className="block overflow-hidden rounded-3xl border-2 border-primary/15 bg-background transition-all hover:-translate-y-0.5 hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <ClassCover
                    theme={item.coverTheme}
                    live={item.live}
                    className="h-28"
                  />
                  <div className="space-y-3 p-5">
                    <div>
                      <h2 className="text-lg font-bold break-words">
                        {item.name}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        {item.teacher} · {item.path}
                      </p>
                    </div>
                    <ProgressBar value={percent} />
                    <p className="flex justify-between text-xs font-semibold tabular-nums">
                      <span>
                        {item.completed}/{item.total} bài học
                      </span>
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <Users className="size-3.5" aria-hidden />
                        {item.memberCount} bạn
                      </span>
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
