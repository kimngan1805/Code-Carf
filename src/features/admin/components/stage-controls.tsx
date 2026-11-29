"use client";

import { AlarmClockPlus, Flag, LoaderCircle, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  closeStageAction,
  extendStageAction,
  openStageAction,
} from "../contest-actions";
import type { StagePhase } from "../contest-read";
import { ConfirmButton } from "./confirm-button";
import { ActionNotice } from "./notice";
import { useContestAction } from "./use-action";

/** Điều hành chặng trực tiếp: mở ngay, gia hạn, đóng và chốt. */
export function StageControls({
  stage,
}: {
  stage: {
    id: string;
    number: number;
    phase: StagePhase;
    working: number;
    advanceTop: number | null;
  };
}) {
  const { pending, error, message, run } = useContestAction();
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {stage.phase === "upcoming" && (
          <ConfirmButton
            title={`Mở chặng ${stage.number} ngay bây giờ?`}
            description="Chặng mở sớm hơn lịch, giữ nguyên độ dài khung giờ. Các chặng sau bị chồng giờ sẽ được dời theo."
            confirmLabel="Mở chặng"
            action={() => openStageAction(stage.id)}
          >
            <Play className="size-4 fill-current" aria-hidden />
            Mở chặng {stage.number} ngay
          </ConfirmButton>
        )}
        {stage.phase === "open" && (
          <>
            <ConfirmButton
              variant="accent"
              title={`Đóng và chốt chặng ${stage.number}?`}
              description={
                <>
                  {stage.working > 0
                    ? `${stage.working} thí sinh đang làm bài. Bài đang mở của họ được tự nộp theo bản lưu cuối. `
                    : ""}
                  Bảng xếp hạng được chốt
                  {stage.advanceTop
                    ? `, lấy top ${stage.advanceTop} đi tiếp`
                    : ""}{" "}
                  và không sửa lại được.
                </>
              }
              confirmLabel="Đóng và chốt"
              danger
              action={() => closeStageAction(stage.id)}
            >
              <Flag className="size-4" aria-hidden />
              Đóng và chốt chặng {stage.number}
            </ConfirmButton>
            {[5, 10].map((minutes) => (
              <Button
                key={minutes}
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => run(() => extendStageAction(stage.id, minutes))}
              >
                {pending ? (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden />
                ) : (
                  <AlarmClockPlus className="size-4" aria-hidden />
                )}
                Thêm {minutes} phút
              </Button>
            ))}
          </>
        )}
      </div>
      <ActionNotice error={error} message={message} />
    </div>
  );
}
