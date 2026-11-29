"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { updateContestInfoAction } from "../contest-actions";
import { fieldClass, fromLocalInput, toLocalInput } from "./local-time";
import { ActionNotice } from "./notice";
import { useContestAction } from "./use-action";

type ContestInfo = {
  id: string;
  title: string;
  description: string;
  startsAt: string | null;
  endsAt: string | null;
  violationThreshold: number;
};

export function ContestInfoForm({ contest }: { contest: ContestInfo }) {
  const action = useContestAction();
  return (
    <InfoFields
      key={JSON.stringify(contest)}
      contest={contest}
      action={action}
    />
  );
}

function InfoFields({
  contest,
  action,
}: {
  contest: ContestInfo;
  action: ReturnType<typeof useContestAction>;
}) {
  const [title, setTitle] = useState(contest.title);
  const [description, setDescription] = useState(contest.description);
  const [startsAt, setStartsAt] = useState(toLocalInput(contest.startsAt));
  const [endsAt, setEndsAt] = useState(toLocalInput(contest.endsAt));
  const [threshold, setThreshold] = useState(
    String(contest.violationThreshold),
  );
  const { pending, error, message, run } = action;
  return (
    <form
      noValidate
      className="space-y-5 rounded-2xl border bg-background p-5 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        void run(() =>
          updateContestInfoAction({
            contestId: contest.id,
            title,
            description,
            startsAt: fromLocalInput(startsAt, contest.startsAt) || null,
            endsAt: fromLocalInput(endsAt, contest.endsAt) || null,
            violationThreshold: Number(threshold),
          }),
        );
      }}
    >
      <label className="block space-y-1.5 text-sm font-semibold">
        Tên cuộc thi
        <input
          value={title}
          maxLength={120}
          onChange={(event) => setTitle(event.target.value)}
          className={fieldClass}
        />
      </label>
      <label className="block space-y-1.5 text-sm font-semibold">
        Giới thiệu
        <textarea
          rows={4}
          maxLength={500}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="block w-full rounded-xl border-2 border-input bg-background p-3 text-sm font-normal focus-visible:border-primary focus-visible:outline-none"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="space-y-1.5 text-sm font-semibold">
          Mở đăng ký
          <input
            type="datetime-local"
            value={startsAt}
            onChange={(event) => setStartsAt(event.target.value)}
            className={fieldClass}
          />
        </label>
        <label className="space-y-1.5 text-sm font-semibold">
          Đóng đăng ký
          <input
            type="datetime-local"
            value={endsAt}
            onChange={(event) => setEndsAt(event.target.value)}
            className={fieldClass}
          />
        </label>
        <label className="space-y-1.5 text-sm font-semibold">
          Ngưỡng cảnh báo vi phạm
          <input
            inputMode="numeric"
            value={threshold}
            onChange={(event) => setThreshold(event.target.value)}
            className={fieldClass}
          />
        </label>
      </div>
      <p className="text-xs leading-5 text-muted-foreground">
        Giờ Việt Nam. Đăng ký phải đóng trước hoặc đúng lúc chặng 1 mở. Thí sinh
        chuyển tab, dán code hoặc thoát toàn màn hình vượt ngưỡng sẽ bị gắn cờ
        để ban tổ chức xem xét, hệ thống không tự trừ điểm.
      </p>
      <div className="flex flex-wrap items-center gap-3 border-t pt-4">
        <Button type="submit" disabled={pending}>
          <Save className="size-4" aria-hidden />
          {pending ? "Đang lưu..." : "Lưu thông tin"}
        </Button>
        <ActionNotice error={error} message={message} />
      </div>
    </form>
  );
}
