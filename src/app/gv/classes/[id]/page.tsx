import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  TrendingUp,
  CircleCheck,
  Users,
} from "lucide-react";
import { ClassAutoRefresh } from "@/features/classrooms/components/class-auto-refresh";
import { AddStudents } from "@/features/classrooms/components/add-students";
import { ClassCode } from "@/features/classrooms/components/class-code";
import { ClassCover } from "@/features/classrooms/components/class-cover";
import { ClassSettings } from "@/features/classrooms/components/class-settings";
import { PostBoard } from "@/features/classrooms/components/post-board";
import { ProgressTable } from "@/features/classrooms/components/progress-table";
import { SessionList } from "@/features/classrooms/components/session-list";
import { StartSession } from "@/features/classrooms/components/start-session";
import { getOwnClass } from "@/features/classrooms/service";
import { AppError } from "@/lib/errors";
import { cn } from "@/lib/utils";

export const metadata = { title: "Lớp học · Code Carf" };

const TABS = [
  ["hoc-vien", "Học viên"],
  ["bang-tin", "Bảng tin"],
  ["buoi-hoc", "Buổi học"],
  ["cai-dat", "Cài đặt"],
] as const;

export default async function ClassPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ muc?: string; moi?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const data = await getOwnClass(id).catch((error) => {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  });
  const { classroom, rooms, members, posts, sessions } = data;
  const tab = TABS.find(([key]) => key === query.muc)?.[0] ?? "hoc-vien";
  const live = sessions.some((item) => !item.endedAt);
  const archived = !!classroom.archivedAt;
  const average = members.length
    ? Math.round(
        members.reduce((sum, item) => sum + item.percent, 0) / members.length,
      )
    : 0;
  const finished = members.filter((item) => item.state === "done").length;
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <ClassAutoRefresh seconds={15} />
      <Link
        href="/gv/classes"
        className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Lớp học
      </Link>
      {query.moi && (
        <p
          role="status"
          className="rounded-2xl border border-success/25 bg-success/10 p-4 text-sm font-medium text-success"
        >
          {query.moi.slice(0, 400)}
        </p>
      )}
      <section className="overflow-hidden rounded-3xl border-2 border-primary/20 bg-background shadow-[4px_4px_0_0_var(--brand-blue)]">
        <ClassCover
          theme={classroom.path.coverTheme}
          live={live}
          className="h-24"
        />
        <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-3">
            <h1 className="text-2xl font-bold break-words sm:text-3xl">
              {classroom.name}
            </h1>
            {classroom.description && (
              <p className="max-w-2xl text-sm text-muted-foreground">
                {classroom.description}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3">
              {!archived && (
                <StartSession classroomId={classroom.id} live={live} />
              )}
              <Link
                href={`/gv/paths/${classroom.path.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                <BookOpen className="size-4" aria-hidden />
                {classroom.path.title}
              </Link>
            </div>
          </div>
          {archived ? (
            <p className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
              Lớp đã lưu trữ, học viên không thấy lớp này.
            </p>
          ) : (
            <ClassCode code={classroom.code} open={classroom.joinOpen} />
          )}
        </div>
      </section>
      <dl className="grid gap-3 sm:grid-cols-3">
        {(
          [
            [Users, "Học viên", members.length, ""],
            [TrendingUp, "Tiến độ trung bình", `${average}%`, ""],
            [CircleCheck, "Đã hoàn thành", finished, ""],
          ] as const
        ).map(([Icon, label, value, tone]) => (
          <div
            key={label}
            className="flex items-center gap-4 rounded-2xl border-2 border-border/70 bg-background p-4"
          >
            <span className="grid size-11 place-items-center rounded-xl bg-secondary/40 text-primary">
              <Icon className="size-5" aria-hidden />
            </span>
            <div>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className={cn("text-2xl font-bold tabular-nums", tone)}>
                {value}
              </dd>
            </div>
          </div>
        ))}
      </dl>
      <nav
        aria-label="Nội dung lớp"
        className="flex gap-1 overflow-x-auto border-b"
      >
        {TABS.map(([key, label]) => (
          <Link
            key={key}
            href={`/gv/classes/${classroom.id}?muc=${key}`}
            aria-current={tab === key ? "page" : undefined}
            className={cn(
              "-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap",
              tab === key
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
      {tab === "hoc-vien" && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <ProgressTable
            classroomId={classroom.id}
            rooms={rooms}
            members={members}
          />
          {!archived && <AddStudents classroomId={classroom.id} />}
        </div>
      )}
      {tab === "bang-tin" && (
        <div className="max-w-3xl">
          <PostBoard
            classroomId={classroom.id}
            posts={posts}
            viewerId={data.viewerId}
            teacherId={classroom.ownerId}
            manage
            readOnly={archived}
          />
        </div>
      )}
      {tab === "buoi-hoc" && <SessionList sessions={sessions} />}
      {tab === "cai-dat" && (
        <ClassSettings
          key={String(archived)}
          classroom={{ ...classroom, archived }}
        />
      )}
    </div>
  );
}
