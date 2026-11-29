import Link from "next/link";
import { Plus, School, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ClassCover } from "@/features/classrooms/components/class-cover";
import { listOwnClasses } from "@/features/classrooms/service";

export const metadata = { title: "Lớp học · Code Carf" };

export default async function ClassesPage() {
  const classes = await listOwnClasses();
  const open = classes.filter((item) => !item.archivedAt);
  const archived = classes.filter((item) => item.archivedAt);
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">
            Không gian lớp học
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Lớp học
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Mở lớp trên một lộ trình, theo dõi từng học viên, đăng bảng tin và
            dạy trực tiếp với câu hỏi cả lớp cùng trả lời.
          </p>
        </div>
        <Button
          asChild
          className="rounded-full px-5 shadow-[3px_3px_0_0_var(--brand-blue)]"
        >
          <Link href="/gv/classes/new">
            <Plus className="size-4" aria-hidden />
            Mở lớp
          </Link>
        </Button>
      </header>
      {open.length === 0 && (
        <section className="rounded-3xl border-2 border-dashed border-primary/25 p-12 text-center">
          <School className="mx-auto size-12 text-primary/50" aria-hidden />
          <p className="mt-3 font-semibold">Chưa có lớp nào</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Chọn một lộ trình, học viên của lộ trình sẽ tự vào lớp.
          </p>
        </section>
      )}
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {open.map((item) => (
          <li key={item.id}>
            <Link
              href={`/gv/classes/${item.id}`}
              className="block overflow-hidden rounded-3xl border-2 border-primary/15 bg-background transition-all hover:-translate-y-0.5 hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <ClassCover
                theme={item.path.coverTheme}
                live={item.live}
                className="h-28"
              />
              <div className="space-y-2 p-5">
                <h2 className="text-lg font-bold break-words">{item.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {item.path.title}
                </p>
                <p className="flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Users className="size-4 text-primary" aria-hidden />
                    {item.memberCount} học viên
                  </span>
                  <span className="font-mono font-bold tracking-widest text-primary">
                    {item.code}
                  </span>
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {archived.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-bold text-muted-foreground">
            Đã lưu trữ
          </h2>
          <ul className="space-y-2">
            {archived.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/gv/classes/${item.id}?muc=cai-dat`}
                  className="flex justify-between gap-3 rounded-2xl border bg-background p-4 text-sm hover:border-primary/40"
                >
                  <span className="font-semibold">{item.name}</span>
                  <span className="text-muted-foreground">
                    {item.path.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
