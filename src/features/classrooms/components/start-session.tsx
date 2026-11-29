"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActionNotice } from "@/features/admin/components/notice";
import { useContestAction } from "@/features/admin/components/use-action";
import { Modal } from "@/features/library/components/modal";
import { startSessionAction } from "../actions";

const field =
  "block w-full rounded-xl border-2 border-input bg-background px-3.5 py-2.5 text-sm font-normal focus-visible:border-primary focus-visible:outline-none";

export function StartSession({
  classroomId,
  live,
}: {
  classroomId: string;
  live: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const { pending, error, run } = useContestAction();
  const close = useCallback(() => setOpen(false), []);
  const room = `/gv/classes/${classroomId}/live`;
  async function start() {
    if (title.trim().length < 3 || pending) return;
    if (await run(() => startSessionAction(classroomId, { title })))
      router.push(room);
  }
  if (live)
    return (
      <Button asChild variant="destructive" className="rounded-full">
        <Link href={room}>
          <Radio className="size-4 motion-safe:animate-pulse" aria-hidden />
          Vào phòng học
        </Link>
      </Button>
    );
  return (
    <>
      <Button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full shadow-[3px_3px_0_0_var(--brand-blue)]"
      >
        <Radio className="size-4" aria-hidden />
        Mở buổi học
      </Button>
      {open && (
        <Modal
          title="Mở buổi học"
          subtitle="Bạn vào thẳng phòng, cả lớp nhận thông báo"
          onClose={close}
          footer={
            <>
              <Button variant="outline" disabled={pending} onClick={close}>
                Hủy
              </Button>
              <Button
                disabled={pending || title.trim().length < 3}
                onClick={() => void start()}
              >
                {pending && (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden />
                )}
                Vào phòng
              </Button>
            </>
          }
        >
          <div className="space-y-4 p-5 sm:p-6">
            <label className="block space-y-1.5 text-sm font-semibold">
              Tên buổi học
              <input
                maxLength={120}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.nativeEvent.isComposing)
                    void start();
                }}
                placeholder="Ví dụ: Buổi 7, Hàm trong C++"
                className={field}
              />
            </label>
            <ActionNotice error={error} message="" />
          </div>
        </Modal>
      )}
    </>
  );
}
