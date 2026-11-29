"use client";

import { useState } from "react";
import { Archive, ArchiveRestore, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/features/admin/components/confirm-button";
import { ActionNotice } from "@/features/admin/components/notice";
import { useContestAction } from "@/features/admin/components/use-action";
import { setClassArchivedAction, updateClassAction } from "../actions";

const field =
  "block w-full rounded-xl border-2 border-input bg-background px-3.5 py-2.5 text-sm font-normal focus-visible:border-primary focus-visible:outline-none";

export function ClassSettings({
  classroom,
}: {
  classroom: {
    id: string;
    name: string;
    description: string;
    autoAdd: boolean;
    joinOpen: boolean;
    archived: boolean;
  };
}) {
  const [name, setName] = useState(classroom.name);
  const [description, setDescription] = useState(classroom.description);
  const [autoAdd, setAutoAdd] = useState(classroom.autoAdd);
  const [joinOpen, setJoinOpen] = useState(classroom.joinOpen);
  const { pending, error, message, run } = useContestAction();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void run(() =>
          updateClassAction(classroom.id, {
            name,
            description,
            autoAdd,
            joinOpen,
          }),
        );
      }}
      className="max-w-2xl space-y-5 rounded-3xl border-2 border-primary/15 bg-background p-5 sm:p-6"
    >
      <label className="block space-y-1.5 text-sm font-semibold">
        Tên lớp
        <input
          required
          maxLength={80}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={field}
        />
      </label>
      <label className="block space-y-1.5 text-sm font-semibold">
        Giới thiệu
        <textarea
          rows={3}
          maxLength={500}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className={field}
        />
      </label>
      {(
        [
          [autoAdd, setAutoAdd, "Tự thêm học viên đăng ký lộ trình vào lớp"],
          [joinOpen, setJoinOpen, "Cho học viên vào lớp bằng mã"],
        ] as const
      ).map(([value, change, label]) => (
        <label
          key={label}
          className="flex cursor-pointer items-center gap-3 text-sm font-semibold"
        >
          <input
            type="checkbox"
            checked={value}
            onChange={(event) => change(event.target.checked)}
            className="size-5 accent-primary"
          />
          {label}
        </label>
      ))}
      <ActionNotice error={error} message={message} />
      <div className="flex flex-wrap justify-between gap-3">
        <Button type="submit" disabled={pending} className="rounded-full">
          {pending && (
            <LoaderCircle className="size-4 animate-spin" aria-hidden />
          )}
          Lưu thay đổi
        </Button>
        {classroom.archived ? (
          <ConfirmButton
            variant="outline"
            className="rounded-full"
            title="Mở lại lớp?"
            description="Học viên lại thấy lớp này."
            confirmLabel="Mở lại"
            action={() => setClassArchivedAction(classroom.id, false)}
          >
            <ArchiveRestore className="size-4" aria-hidden />
            Mở lại lớp
          </ConfirmButton>
        ) : (
          <ConfirmButton
            variant="outline"
            className="rounded-full"
            title="Lưu trữ lớp?"
            description="Học viên không còn thấy lớp, buổi học đang mở sẽ kết thúc. Dữ liệu vẫn giữ và mở lại được."
            confirmLabel="Lưu trữ"
            action={() => setClassArchivedAction(classroom.id, true)}
          >
            <Archive className="size-4" aria-hidden />
            Lưu trữ lớp
          </ConfirmButton>
        )}
      </div>
    </form>
  );
}
