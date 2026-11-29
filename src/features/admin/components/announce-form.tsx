"use client";

import { useState } from "react";
import { Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { announceAction } from "../contest-actions";
import { ActionNotice } from "./notice";
import { useContestAction } from "./use-action";

export function AnnounceForm({
  contestId,
  disabled,
}: {
  contestId: string;
  disabled: boolean;
}) {
  const [text, setText] = useState("");
  const { pending, error, message, run } = useContestAction();
  return (
    <form
      className="space-y-3"
      onSubmit={async (event) => {
        event.preventDefault();
        if (await run(() => announceAction(contestId, text))) setText("");
      }}
    >
      <label className="sr-only" htmlFor="announce">
        Nội dung thông báo
      </label>
      <textarea
        id="announce"
        rows={3}
        maxLength={500}
        value={text}
        disabled={disabled || pending}
        onChange={(event) => setText(event.target.value)}
        placeholder={
          disabled
            ? "Xuất bản cuộc thi để gửi thông báo."
            : "Ví dụ: Chặng 2 mở lúc 20:00, các bạn vào sớm 5 phút nhé!"
        }
        className="block w-full rounded-xl border-2 border-input bg-background p-3 text-sm focus-visible:border-primary focus-visible:outline-none disabled:bg-muted"
      />
      <Button
        type="submit"
        size="sm"
        disabled={disabled || pending || text.trim().length < 5}
      >
        <Megaphone className="size-4" aria-hidden />
        {pending ? "Đang gửi..." : "Gửi tới mọi thí sinh"}
      </Button>
      <ActionNotice error={error} message={message} />
    </form>
  );
}
