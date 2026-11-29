"use client";

import { useState } from "react";
import { CalendarClock, Lock, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  quickScheduleAction,
  updateContestStageAction,
} from "../contest-actions";
import type { StagePhase } from "../contest-read";
import { fieldClass, fromLocalInput, toLocalInput } from "./local-time";
import { ActionNotice } from "./notice";
import { StagePhaseBadge } from "./stage-phase";
import { useContestAction } from "./use-action";

export function QuickScheduleForm({
  contestId,
  defaultOpensAt,
}: {
  contestId: string;
  defaultOpensAt: string;
}) {
  const [first, setFirst] = useState(toLocalInput(defaultOpensAt));
  const [windowMinutes, setWindow] = useState("45");
  const [duration, setDuration] = useState("30");
  const [gap, setGap] = useState("15");
  const [perDay, setPerDay] = useState(true);
  const { pending, error, message, run } = useContestAction();
  return (
    <form
      noValidate
      className="space-y-4 rounded-2xl border-2 border-dashed border-primary/30 bg-brand-sky-light/15 p-5"
      onSubmit={(event) => {
        event.preventDefault();
        void run(
          () =>
            quickScheduleAction({
              contestId,
              firstOpensAt: fromLocalInput(first),
              windowMinutes: Number(windowMinutes),
              durationMinutes: Number(duration),
              gapMinutes: Number(gap),
              dayPerRound: perDay,
            }),
          "Đã xếp lịch cho tất cả các chặng.",
        );
      }}
    >
      <h2 className="flex items-center gap-2 font-bold">
        <CalendarClock className="size-5 text-primary" aria-hidden />
        Xếp lịch nhanh
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1 text-sm font-semibold">
          Chặng 1 mở lúc
          <input
            type="datetime-local"
            value={first}
            onChange={(event) => setFirst(event.target.value)}
            className={fieldClass}
          />
        </label>
        {(
          [
            ["Mỗi chặng mở (phút)", windowMinutes, setWindow],
            ["Thời gian làm (phút)", duration, setDuration],
            ["Nghỉ giữa chặng (phút)", gap, setGap],
          ] as const
        ).map(([label, value, set]) => (
          <label key={label} className="space-y-1 text-sm font-semibold">
            {label}
            <input
              inputMode="numeric"
              value={value}
              onChange={(event) => set(event.target.value)}
              className={fieldClass}
            />
          </label>
        ))}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={perDay}
          onChange={(event) => setPerDay(event.target.checked)}
          className="size-4 accent-[var(--brand-blue)]"
        />
        Mỗi vòng một ngày, cùng giờ bắt đầu
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Đang xếp..." : "Áp dụng cho 8 chặng"}
        </Button>
        <ActionNotice error={error} message={message} />
      </div>
    </form>
  );
}

export type StageFormData = {
  id: string;
  number: number;
  name: string;
  round: string;
  opensAt: string | null;
  closesAt: string | null;
  durationMinutes: number;
  advanceTop: number | null;
  phase: StagePhase;
  position: number;
  total: number;
  last: boolean;
};

/**
 * Lịch có thể đổi từ nơi khác (mở sớm, gia hạn): các ô nhập được dựng lại theo dữ liệu mới, còn
 * lời nhắn lưu thành công nằm ở ngoài nên không mất.
 */
export function StageForm({ stage }: { stage: StageFormData }) {
  const action = useContestAction();
  return (
    <StageFields key={JSON.stringify(stage)} stage={stage} action={action} />
  );
}

function StageFields({
  stage,
  action,
}: {
  stage: StageFormData;
  action: ReturnType<typeof useContestAction>;
}) {
  const [name, setName] = useState(stage.name);
  const [round, setRound] = useState(stage.round);
  const [opensAt, setOpensAt] = useState(toLocalInput(stage.opensAt));
  const [closesAt, setClosesAt] = useState(toLocalInput(stage.closesAt));
  const [duration, setDuration] = useState(String(stage.durationMinutes));
  const [top, setTop] = useState(
    stage.advanceTop ? String(stage.advanceTop) : "",
  );
  const { pending, error, message, run } = action;
  const done = stage.phase === "done" || stage.phase === "grading";
  const opened = done || stage.phase === "open";
  const roundEnd = stage.position === stage.total;
  const textField = (
    label: string,
    value: string,
    set: (value: string) => void,
    disabled: boolean,
    extra: React.ComponentProps<"input"> = {},
  ) => (
    <label className="space-y-1 text-sm font-semibold">
      {label}
      <input
        value={value}
        disabled={disabled || pending}
        onChange={(event) => set(event.target.value)}
        className={fieldClass}
        {...extra}
      />
    </label>
  );
  return (
    <form
      noValidate
      aria-label={`Chặng ${stage.number}`}
      className={cn(
        "space-y-4 rounded-2xl border bg-background p-5",
        stage.phase === "open" && "border-success ring-2 ring-success/20",
        done && "bg-muted/30",
      )}
      onSubmit={(event) => {
        event.preventDefault();
        void run(() =>
          updateContestStageAction({
            stageId: stage.id,
            name,
            round,
            opensAt: fromLocalInput(opensAt, stage.opensAt),
            closesAt: fromLocalInput(closesAt, stage.closesAt),
            durationMinutes: Number(duration),
            advanceTop: top.trim() === "" ? null : Number(top),
          }),
        );
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-accent-strong">
            {stage.round} · chặng {stage.position}/{stage.total} của vòng
          </p>
          <h3 className="text-lg font-bold">
            Chặng {stage.number}: {stage.name}
          </h3>
        </div>
        <StagePhaseBadge phase={stage.phase} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {textField("Tên chặng", name, setName, opened, { maxLength: 60 })}
        {textField("Vòng", round, setRound, opened, { maxLength: 40 })}
        {textField("Thời gian làm (phút)", duration, setDuration, done, {
          inputMode: "numeric",
        })}
        {textField("Mở lúc", opensAt, setOpensAt, opened, {
          type: "datetime-local",
        })}
        {textField("Đóng lúc", closesAt, setClosesAt, done, {
          type: "datetime-local",
        })}
        {textField(
          roundEnd && !stage.last ? "Lấy top vào vòng sau" : "Lấy top đi tiếp",
          top,
          setTop,
          done || stage.last,
          {
            inputMode: "numeric",
            placeholder: stage.last ? "Chặng cuối" : "Để trống = tất cả",
          },
        )}
      </div>
      {done ? (
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Lock className="size-4" aria-hidden />
          Chặng đã đóng, cài đặt không đổi được nữa.
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="sm" disabled={pending}>
            <Save className="size-4" aria-hidden />
            {pending ? "Đang lưu..." : `Lưu chặng ${stage.number}`}
          </Button>
          <ActionNotice error={error} message={message} />
        </div>
      )}
    </form>
  );
}
