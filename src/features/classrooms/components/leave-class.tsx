"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { ConfirmButton } from "@/features/admin/components/confirm-button";
import { leaveClassAction } from "../actions";

export function LeaveClass({ classroomId }: { classroomId: string }) {
  const router = useRouter();
  return (
    <ConfirmButton
      variant="ghost"
      size="sm"
      title="Rời lớp?"
      description="Bạn không còn thấy lớp này. Tiến độ trên lộ trình vẫn giữ nguyên, muốn quay lại thì nhập mã lớp."
      confirmLabel="Rời lớp"
      action={() => leaveClassAction(classroomId)}
      onDone={() => router.push("/hv/classes")}
    >
      <LogOut className="size-4" aria-hidden />
      Rời lớp
    </ConfirmButton>
  );
}
