"use client";

import { useState } from "react";
import { Sailboat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActionNotice } from "@/features/admin/components/notice";
import { useContestAction } from "@/features/admin/components/use-action";
import { startRaceAction } from "../actions";

export type RaceChoice = { id: string; title: string; count: number };

/** Giảng viên chọn bộ câu hỏi và thời gian rồi cho cả lớp đua. */
export function StartRace({
  classroomId,
  sets,
  racing,
  onStarted,
}: {
  classroomId: string;
  sets: RaceChoice[];
  racing: boolean;
  onStarted: () => Promise<void>;
}) {
  const { pending, error, run } = useContestAction();
  const [set, setSet] = useState(sets[0]?.id ?? "");
  const [minutes, setMinutes] = useState(5);
  const [teamSize, setTeamSize] = useState(1);
  const [bots, setBots] = useState(true);
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        if (
          await run(() =>
            startRaceAction(classroomId, {
              setId: set,
              minutes,
              teamSize,
              bots,
            }),
          )
        )
          await onStarted();
      }}
      className="space-y-5 p-1"
    >
      <fieldset className="space-y-2">
        <legend className="mb-2 font-bold">Bộ câu hỏi</legend>
        {sets.map((item) => (
          <label
            key={item.id}
            className="flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 has-checked:border-primary has-checked:bg-secondary/30"
          >
            <input
              type="radio"
              name="race-set"
              checked={set === item.id}
              onChange={() => setSet(item.id)}
              className="size-5 accent-primary"
            />
            <span className="flex-1 font-semibold">{item.title}</span>
            <span className="text-sm text-muted-foreground">
              {item.count} câu
            </span>
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-bold">Thời gian</legend>
        <div className="flex gap-2">
          {[3, 5, 8].map((item) => (
            <label
              key={item}
              className="flex-1 cursor-pointer rounded-xl border-2 p-2.5 text-center font-semibold has-checked:border-primary has-checked:bg-secondary/30 has-focus-visible:outline-2 has-focus-visible:outline-ring"
            >
              <input
                type="radio"
                name="race-minutes"
                checked={minutes === item}
                onChange={() => setMinutes(item)}
                className="sr-only"
              />
              {item} phút
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-bold">Kiểu đua</legend>
        <div className="grid grid-cols-2 gap-2">
          {[1, 2, 3, 4].map((item) => (
            <label
              key={item}
              className="cursor-pointer rounded-xl border-2 p-2.5 text-center font-semibold has-checked:border-primary has-checked:bg-secondary/30 has-focus-visible:outline-2 has-focus-visible:outline-ring"
            >
              <input
                type="radio"
                name="race-team"
                checked={teamSize === item}
                onChange={() => setTeamSize(item)}
                className="sr-only"
              />
              {item === 1 ? "Cá nhân" : `Đội ${item} người`}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 font-semibold">
        <input
          type="checkbox"
          checked={bots}
          onChange={(event) => setBots(event.target.checked)}
          className="size-5 accent-primary"
        />
        Thêm 3 đội máy cùng đua
      </label>
      <Button
        type="submit"
        size="lg"
        disabled={pending || racing}
        className="w-full rounded-full"
      >
        <Sailboat className="size-5" aria-hidden />
        {racing
          ? "Đang đua"
          : teamSize === 1
            ? "Cho cả lớp đua"
            : "Mở phòng chờ lập đội"}
      </Button>
      <ActionNotice error={error} message="" />
    </form>
  );
}
