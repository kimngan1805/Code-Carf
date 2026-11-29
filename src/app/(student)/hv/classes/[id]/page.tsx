import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Check, Crown, Lock, Play, Radio } from "lucide-react";
import { ClassAutoRefresh } from "@/features/classrooms/components/class-auto-refresh";
import { Button } from "@/components/ui/button";
import {
  Avatar,
  ClassCover,
  ProgressBar,
} from "@/features/classrooms/components/class-cover";
import { LeaveClass } from "@/features/classrooms/components/leave-class";
import { PostBoard } from "@/features/classrooms/components/post-board";
import { getJoinedClass } from "@/features/classrooms/service";
import { AppError } from "@/lib/errors";
import { cn } from "@/lib/utils";

export const metadata = { title: "Lớp học · Code Carf" };

export default async function StudentClassPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getJoinedClass(id).catch((error) => {
    if (error instanceof AppError && error.status === 404) notFound();
    if (error instanceof AppError && error.status === 403)
      redirect("/forbidden");
    throw error;
  });
  const { classroom, rooms, me, ranking, posts, sessions, viewerId } = data;
  const live = sessions.find((item) => !item.endedAt);
  const next = rooms.find((room) => !room.done && room.open);
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <ClassAutoRefresh seconds={10} />
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/hv/classes"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Lớp của bạn
        </Link>
        <LeaveClass classroomId={classroom.id} />
      </div>
      {live && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-destructive/40 bg-destructive/5 p-4 sm:p-5">
          <p className="flex min-w-0 items-center gap-3 font-semibold">
            <Radio
              className="size-5 shrink-0 text-destructive motion-safe:animate-pulse"
              aria-hidden
            />
            <span className="min-w-0 break-words">
              Buổi học đang diễn ra: {live.title}
            </span>
          </p>
          <Button asChild variant="destructive" className="rounded-full">
            <Link href={`/hv/classes/${classroom.id}/live`}>Vào học ngay</Link>
          </Button>
        </section>
      )}
      <section className="overflow-hidden rounded-3xl border-2 border-primary/20 bg-background shadow-[4px_4px_0_0_var(--brand-blue)]">
        <ClassCover theme={classroom.path.coverTheme} className="h-24" />
        <div className="space-y-3 p-5 sm:p-6">
          <h1 className="text-2xl font-bold break-words sm:text-3xl">
            {classroom.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            Giảng viên {classroom.teacher} · {classroom.path.title}
          </p>
          {classroom.description && (
            <p className="max-w-2xl text-sm">{classroom.description}</p>
          )}
          <div className="max-w-md space-y-1.5">
            <div className="flex justify-between text-sm font-semibold tabular-nums">
              <span>
                {me.completed}/{rooms.length} bài học
              </span>
              <span>{me.percent}%</span>
            </div>
            <ProgressBar value={me.percent} />
          </div>
          {next && (
            <Button asChild className="rounded-full">
              <Link href={`/hv/rooms/${next.id}`}>
                <Play className="size-4" aria-hidden />
                Học tiếp: {next.title}
              </Link>
            </Button>
          )}
        </div>
      </section>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <PostBoard
          classroomId={classroom.id}
          posts={posts}
          viewerId={viewerId}
          teacherId={data.teacherId}
          manage={false}
        />
        <div className="space-y-6">
          <section
            aria-labelledby="rank-title"
            className="rounded-3xl border-2 border-primary/15 bg-background p-5"
          >
            <h2 id="rank-title" className="font-bold">
              XP tuần của lớp
            </h2>
            <ol className="mt-3 space-y-1">
              {ranking.slice(0, 10).map((item, index) => (
                <li
                  key={item.id}
                  className={cn(
                    "flex items-center gap-3 rounded-xl p-2 text-sm",
                    item.id === viewerId && "bg-secondary/30 font-semibold",
                  )}
                >
                  <span className="w-5 text-center font-bold text-primary tabular-nums">
                    {index === 0 && item.weeklyXp > 0 ? (
                      <Crown
                        className="size-4 text-accent-strong"
                        aria-label="Hạng 1"
                      />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <Avatar name={item.name} className="size-8 text-xs" />
                  <span className="min-w-0 flex-1 truncate">
                    {item.name}
                    {item.id === viewerId && " (bạn)"}
                  </span>
                  <span className="font-bold tabular-nums">
                    {item.weeklyXp} XP
                  </span>
                </li>
              ))}
            </ol>
          </section>
          <section
            aria-labelledby="rooms-title"
            className="rounded-3xl border-2 border-primary/15 bg-background p-5"
          >
            <h2 id="rooms-title" className="font-bold">
              Bài học
            </h2>
            <ol className="mt-3 space-y-1">
              {rooms.map((room) => {
                const inner = (
                  <>
                    <span
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-lg text-xs font-bold",
                        room.done
                          ? "bg-success text-success-foreground"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {room.done ? (
                        <Check className="size-4" aria-label="Đã học" />
                      ) : room.open ? (
                        room.position
                      ) : (
                        <Lock className="size-3.5" aria-label="Chưa mở" />
                      )}
                    </span>
                    <span className="min-w-0 truncate">{room.title}</span>
                  </>
                );
                return (
                  <li key={room.id}>
                    {room.open ? (
                      <Link
                        href={`/hv/rooms/${room.id}`}
                        className="flex items-center gap-3 rounded-xl p-1.5 text-sm font-medium hover:bg-muted"
                      >
                        {inner}
                      </Link>
                    ) : (
                      <span className="flex items-center gap-3 rounded-xl p-1.5 text-sm text-muted-foreground">
                        {inner}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
