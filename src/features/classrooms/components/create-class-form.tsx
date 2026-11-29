"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BookOpen, Check, LoaderCircle, UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActionNotice } from "@/features/admin/components/notice";
import { coverThemeClass } from "@/features/paths/cover-themes";
import { cn } from "@/lib/utils";
import { createClassAction } from "../actions";
import type { listClassPaths } from "../service";
import { Avatar } from "./class-cover";

type ClassPath = Awaited<ReturnType<typeof listClassPaths>>[number];

const field =
  "block w-full rounded-xl border-2 border-input bg-background px-3.5 py-2.5 text-sm focus-visible:border-primary focus-visible:outline-none";

/** Mở lớp: chọn lộ trình thì thấy ngay học viên sẽ được đưa vào lớp. */
export function CreateClassForm({ paths }: { paths: ClassPath[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [pathId, setPathId] = useState(paths.length === 1 ? paths[0].id : "");
  const [autoAdd, setAutoAdd] = useState(true);
  const [emails, setEmails] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const path = paths.find((item) => item.id === pathId);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError("");
    try {
      const result = await createClassAction({
        name,
        description,
        pathId,
        autoAdd,
        emails,
      });
      if (result.error || !result.id) {
        setError(result.error ?? "Chưa mở được lớp.");
        setPending(false);
        return;
      }
      router.push(
        `/gv/classes/${result.id}?moi=${encodeURIComponent(result.message ?? "")}`,
      );
    } catch {
      setError("Mất kết nối. Vui lòng thử lại.");
      setPending(false);
    }
  }

  if (paths.length === 0)
    return (
      <section className="rounded-3xl border-2 border-dashed border-primary/25 p-10 text-center">
        <BookOpen className="mx-auto size-10 text-primary/50" aria-hidden />
        <p className="mt-3 font-semibold">Bạn chưa có lộ trình đã xuất bản</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Mỗi lớp học trên một lộ trình. Hãy xuất bản lộ trình trước rồi mở lớp.
        </p>
        <Button asChild className="mt-5 rounded-full">
          <Link href="/gv/paths">Đến lộ trình học</Link>
        </Button>
      </section>
    );

  return (
    <form
      onSubmit={submit}
      className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]"
    >
      <div className="space-y-6">
        <section className="space-y-4 rounded-3xl border-2 border-primary/15 bg-background p-5 sm:p-6">
          <h2 className="text-lg font-bold">1. Đặt tên lớp</h2>
          <label className="block space-y-1.5 text-sm font-semibold">
            Tên lớp
            <input
              required
              maxLength={80}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ví dụ: 23ITe · Lập trình C++"
              className={cn(field, "font-normal")}
            />
          </label>
          <label className="block space-y-1.5 text-sm font-semibold">
            Giới thiệu{" "}
            <span className="font-normal text-muted-foreground">
              (không bắt buộc)
            </span>
            <textarea
              rows={2}
              maxLength={500}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Lịch học, yêu cầu, lời chào..."
              className={cn(field, "font-normal")}
            />
          </label>
        </section>

        <section className="space-y-4 rounded-3xl border-2 border-primary/15 bg-background p-5 sm:p-6">
          <h2 className="text-lg font-bold" id="pick-path">
            2. Chọn lộ trình
          </h2>
          <div
            role="radiogroup"
            aria-labelledby="pick-path"
            className="grid gap-3 sm:grid-cols-2"
          >
            {paths.map((item) => {
              const active = item.id === pathId;
              return (
                <label
                  key={item.id}
                  className={cn(
                    "relative flex cursor-pointer gap-3 rounded-2xl border-2 p-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring",
                    active
                      ? "border-primary bg-secondary/25"
                      : "border-border hover:border-primary/40",
                  )}
                >
                  <input
                    type="radio"
                    name="path"
                    checked={active}
                    onChange={() => setPathId(item.id)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-12 shrink-0 place-items-center rounded-xl bg-linear-to-br text-primary-foreground",
                      coverThemeClass(item.coverTheme),
                    )}
                  >
                    {active ? (
                      <Check className="size-6" />
                    ) : (
                      <BookOpen className="size-5" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold break-words">
                      {item.title}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {item.rooms} bài học · {item.students.length} học viên
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </section>

        <section className="space-y-4 rounded-3xl border-2 border-primary/15 bg-background p-5 sm:p-6">
          <h2 className="text-lg font-bold">3. Học viên</h2>
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={autoAdd}
              onChange={(event) => setAutoAdd(event.target.checked)}
              className="mt-0.5 size-5 accent-primary"
            />
            <span>
              <span className="font-semibold">
                Tự thêm học viên của lộ trình vào lớp
              </span>
              <span className="block text-muted-foreground">
                Gồm người đang học và người đăng ký lộ trình sau này.
              </span>
            </span>
          </label>
          <label className="block space-y-1.5 text-sm font-semibold">
            Thêm bằng email{" "}
            <span className="font-normal text-muted-foreground">
              (không bắt buộc)
            </span>
            <textarea
              rows={3}
              value={emails}
              onChange={(event) => setEmails(event.target.value)}
              placeholder="Dán danh sách email, mỗi dòng một email"
              className={cn(field, "font-normal")}
            />
          </label>
        </section>
      </div>

      <aside className="space-y-4 rounded-3xl border-2 border-primary/20 bg-background p-5 shadow-[4px_4px_0_0_var(--brand-blue)] lg:sticky lg:top-24">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-bold">Học viên sẽ vào lớp</h2>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/40 px-3 py-1 text-xs font-bold text-primary tabular-nums">
            <Users className="size-3.5" aria-hidden />
            {autoAdd && path ? path.students.length : 0}
          </span>
        </div>
        <div aria-live="polite">
          {!path ? (
            <p className="rounded-2xl bg-muted/40 p-4 text-sm text-muted-foreground">
              Chọn một lộ trình để xem học viên.
            </p>
          ) : !autoAdd ? (
            <p className="rounded-2xl bg-muted/40 p-4 text-sm text-muted-foreground">
              Lớp bắt đầu trống. Học viên vào bằng mã hoặc email.
            </p>
          ) : path.students.length === 0 ? (
            <p className="rounded-2xl bg-muted/40 p-4 text-sm text-muted-foreground">
              Lộ trình chưa có học viên. Ai đăng ký sau sẽ tự vào lớp.
            </p>
          ) : (
            <ul className="max-h-96 space-y-1 overflow-y-auto">
              {path.students.map((student) => (
                <li
                  key={student.id}
                  className="flex items-center gap-3 rounded-xl p-1.5"
                >
                  <Avatar name={student.name} />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">
                      {student.name}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {student.email}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <ActionNotice error={error} message="" />
        <Button
          type="submit"
          size="lg"
          disabled={pending || !pathId || name.trim().length < 3}
          className="w-full rounded-full"
        >
          {pending ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden />
          ) : (
            <UserPlus className="size-4" aria-hidden />
          )}
          Mở lớp
        </Button>
      </aside>
    </form>
  );
}
