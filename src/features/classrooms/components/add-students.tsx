"use client";

import { useState } from "react";
import { LoaderCircle, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActionNotice } from "@/features/admin/components/notice";
import { useContestAction } from "@/features/admin/components/use-action";
import { addStudentsAction } from "../actions";

export function AddStudents({ classroomId }: { classroomId: string }) {
  const [text, setText] = useState("");
  const { pending, error, message, run } = useContestAction();
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        if (await run(() => addStudentsAction(classroomId, text))) setText("");
      }}
      className="space-y-3 rounded-2xl border-2 border-primary/15 bg-background p-4"
    >
      <label className="block space-y-1.5 text-sm font-semibold">
        Thêm học viên bằng email
        <textarea
          rows={2}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Mỗi dòng một email"
          className="block w-full rounded-xl border-2 border-input bg-background p-3 text-sm font-normal focus-visible:border-primary focus-visible:outline-none"
        />
      </label>
      <Button
        type="submit"
        size="sm"
        disabled={pending || !text.trim()}
        className="rounded-full"
      >
        {pending ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden />
        ) : (
          <UserPlus className="size-4" aria-hidden />
        )}
        Thêm vào lớp
      </Button>
      <ActionNotice error={error} message={message} />
    </form>
  );
}
