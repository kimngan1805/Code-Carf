"use client";

import { useState } from "react";
import { LoaderCircle, Pin, PinOff, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActionNotice } from "@/features/admin/components/notice";
import { useContestAction } from "@/features/admin/components/use-action";
import { cn } from "@/lib/utils";
import {
  createPostAction,
  deletePostAction,
  setPostPinnedAction,
} from "../actions";
import { Avatar } from "./class-cover";

type Post = {
  id: string;
  body: string;
  pinned: boolean;
  createdAt: Date;
  author: { id: string; name: string };
};

const when = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  hour: "2-digit",
  minute: "2-digit",
  day: "2-digit",
  month: "2-digit",
});

/** Bảng tin của lớp: giảng viên ghim và xóa được mọi bài, học viên xóa bài của mình. */
export function PostBoard({
  classroomId,
  posts,
  viewerId,
  teacherId,
  manage,
  readOnly = false,
}: {
  classroomId: string;
  posts: Post[];
  viewerId: string;
  teacherId: string;
  manage: boolean;
  readOnly?: boolean;
}) {
  const [body, setBody] = useState("");
  const { pending, error, message, run } = useContestAction();
  return (
    <section aria-label="Bảng tin" className="space-y-4">
      {!readOnly && (
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            if (await run(() => createPostAction(classroomId, body)))
              setBody("");
          }}
          className="space-y-3 rounded-3xl border-2 border-primary/15 bg-background p-4 sm:p-5"
        >
          <label className="sr-only" htmlFor="class-post">
            Nội dung bài đăng
          </label>
          <textarea
            id="class-post"
            rows={3}
            maxLength={3000}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder={
              manage
                ? "Thông báo cho cả lớp..."
                : "Đặt câu hỏi hoặc chia sẻ với lớp..."
            }
            className="block w-full resize-y rounded-2xl border-2 border-input bg-background p-3.5 text-sm focus-visible:border-primary focus-visible:outline-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              {manage ? "Mọi học viên sẽ nhận thông báo." : ""}
            </p>
            <Button
              type="submit"
              disabled={pending || !body.trim()}
              className="rounded-full"
            >
              {pending ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden />
              ) : (
                <Send className="size-4" aria-hidden />
              )}
              Đăng
            </Button>
          </div>
          <ActionNotice error={error} message={message} />
        </form>
      )}
      {posts.length === 0 && (
        <p className="rounded-3xl border-2 border-dashed border-primary/20 p-8 text-center text-sm text-muted-foreground">
          Bảng tin chưa có gì.
        </p>
      )}
      <ul className="space-y-3">
        {posts.map((post) => (
          <li
            key={post.id}
            className={cn(
              "rounded-3xl border-2 bg-background p-4 sm:p-5",
              post.pinned ? "border-accent/50" : "border-border/70",
            )}
          >
            <div className="flex items-start gap-3">
              <Avatar name={post.author.name} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-2 text-sm">
                  <span className="font-semibold">{post.author.name}</span>
                  {post.author.id === teacherId && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">
                      Giảng viên
                    </span>
                  )}
                  {post.pinned && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-strong">
                      <Pin className="size-3.5" aria-hidden />
                      Đã ghim
                    </span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {when.format(post.createdAt)}
                </p>
              </div>
              <div className="flex shrink-0">
                {manage && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={pending}
                    aria-label={post.pinned ? "Bỏ ghim" : "Ghim bài"}
                    onClick={() =>
                      run(() => setPostPinnedAction(post.id, !post.pinned))
                    }
                  >
                    {post.pinned ? (
                      <PinOff className="size-4" aria-hidden />
                    ) : (
                      <Pin className="size-4" aria-hidden />
                    )}
                  </Button>
                )}
                {(manage || post.author.id === viewerId) && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={pending}
                    aria-label="Xóa bài"
                    onClick={() => run(() => deletePostAction(post.id))}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                )}
              </div>
            </div>
            <p className="mt-3 text-sm leading-6 break-words whitespace-pre-line">
              {post.body}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
