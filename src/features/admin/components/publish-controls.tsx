"use client";

import { Rocket, Undo2 } from "lucide-react";
import { setContestPublishedAction } from "../contest-actions";
import { ConfirmButton } from "./confirm-button";

export function PublishControls({
  contestId,
  status,
  started,
  ready,
}: {
  contestId: string;
  status: string;
  started: boolean;
  ready: boolean;
}) {
  if (status === "DRAFT")
    return (
      <ConfirmButton
        title="Xuất bản cuộc thi?"
        description="Học viên sẽ thấy cuộc thi và đăng ký được trong thời gian mở đăng ký. Đề của từng chặng tự khóa khi chặng mở."
        confirmLabel="Xuất bản"
        disabled={!ready}
        action={() => setContestPublishedAction(contestId, true)}
      >
        <Rocket className="size-4" aria-hidden />
        Xuất bản
      </ConfirmButton>
    );
  if (started) return null;
  return (
    <ConfirmButton
      variant="outline"
      title="Gỡ xuất bản?"
      description="Cuộc thi về bản nháp và ẩn khỏi trang học viên. Danh sách thí sinh đã đăng ký được giữ nguyên."
      confirmLabel="Gỡ xuất bản"
      action={() => setContestPublishedAction(contestId, false)}
    >
      <Undo2 className="size-4" aria-hidden />
      Gỡ xuất bản
    </ConfirmButton>
  );
}
