"use client";

import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MAX_CHAT } from "../chat";
import type { Meeting } from "./use-meeting";

const clock = new Intl.DateTimeFormat("vi-VN", {
  hour: "2-digit",
  minute: "2-digit",
});

export function ChatPanel({ meeting }: { meeting: Meeting }) {
  const { chat, send, room, status } = meeting;
  const [text, setText] = useState("");
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [chat.length]);
  if (!room)
    return (
      <p className="p-6 text-center text-sm text-muted-foreground">
        Vào phòng họp để nhắn với cả lớp.
      </p>
    );
  return (
    <div className="flex h-full min-h-72 flex-col">
      <ul
        ref={list}
        aria-live="polite"
        aria-label="Tin nhắn"
        className="flex-1 space-y-3 overflow-y-auto p-1"
      >
        {chat.length === 0 && (
          <li className="pt-8 text-center text-sm text-muted-foreground">
            Chưa có tin nhắn.
          </li>
        )}
        {chat.map((message) => {
          const mine = message.from === room.localParticipant.identity;
          return (
            <li key={message.id} className={cn(mine && "text-right")}>
              <p className="text-[11px] text-muted-foreground">
                {mine ? "Bạn" : message.name} ·{" "}
                {clock.format(new Date(message.at))}
              </p>
              <p
                className={cn(
                  "inline-block max-w-[85%] rounded-2xl px-3 py-2 text-left text-sm break-words whitespace-pre-line",
                  mine ? "bg-primary text-primary-foreground" : "bg-muted",
                )}
              >
                {message.text}
              </p>
            </li>
          );
        })}
      </ul>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          if (await send(text)) setText("");
        }}
        className="mt-3 flex gap-2"
      >
        <input
          aria-label="Tin nhắn"
          maxLength={MAX_CHAT}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Nhắn cho cả lớp..."
          className="min-w-0 flex-1 rounded-full border-2 border-input bg-background px-4 text-sm focus-visible:border-primary focus-visible:outline-none"
        />
        <Button
          type="submit"
          size="sm"
          aria-label="Gửi tin"
          disabled={!text.trim() || status !== "connected"}
          className="h-10 rounded-full"
        >
          <Send className="size-4" aria-hidden />
        </Button>
      </form>
    </div>
  );
}
