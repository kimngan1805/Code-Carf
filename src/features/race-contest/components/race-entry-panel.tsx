"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Crown, LogOut, Sailboat, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/features/admin/components/confirm-button";
import { ActionNotice } from "@/features/admin/components/notice";
import { useContestAction } from "@/features/admin/components/use-action";
import {
  cancelRaceInviteAction,
  inviteRaceAction,
  launchRaceContestAction,
  leaveRaceAction,
  registerRaceAction,
  replyRaceInviteAction,
} from "../actions";
import { raceHref } from "../catalog";
import type { RaceContestView } from "../service";

const field =
  "block w-full rounded-xl border-2 border-input bg-background px-3.5 py-2.5 text-sm focus-visible:border-primary focus-visible:outline-none";

/** Đăng ký cá nhân hay đội, mời bạn và vào đua. */
export function RaceEntryPanel({ view }: { view: RaceContestView }) {
  const { contest, entry, invites } = view;
  const { slug } = contest;
  const router = useRouter();
  const { pending, error, message, run } = useContestAction();
  const [size, setSize] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const play = `${raceHref(slug)}/dua`;
  const waiting = !entry || entry.size > 1;
  const racing = !!entry?.racing;

  // Chờ lời mời, chờ bạn đồng ý hoặc chờ đội xuất phát: tự cập nhật vài giây một lần.
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => {
      if (!document.hidden) router.refresh();
    }, 4000);
    return () => clearInterval(timer);
  }, [waiting, router]);

  if (!view.student)
    return (
      <p className="text-sm text-muted-foreground">
        Chỉ tài khoản học viên đăng ký được cuộc thi này.
      </p>
    );
  const go = async () => {
    if (await run(() => launchRaceContestAction(slug))) router.push(play);
  };
  if (!entry)
    return (
      <div className="space-y-5">
        {invites.map((item) => (
          <section
            key={item.entryId}
            aria-label="Lời mời vào đội"
            className="space-y-3 rounded-2xl border-2 border-accent-strong p-4"
          >
            <p className="text-sm">
              <b>{item.from}</b> mời bạn vào <b>{item.name}</b> ({item.members}/
              {item.size} người)
            </p>
            <div className="flex gap-2">
              <Button
                disabled={pending}
                onClick={() =>
                  void run(() =>
                    replyRaceInviteAction(slug, item.entryId, true),
                  )
                }
                className="rounded-full"
              >
                Vào đội
              </Button>
              <Button
                variant="outline"
                disabled={pending}
                onClick={() =>
                  void run(() =>
                    replyRaceInviteAction(slug, item.entryId, false),
                  )
                }
                className="rounded-full"
              >
                Từ chối
              </Button>
            </div>
          </section>
        ))}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void run(() => registerRaceAction(slug, { size, name }));
          }}
          className="space-y-4"
        >
          <fieldset>
            <legend className="mb-2 font-bold">Đăng ký theo</legend>
            <div className="grid grid-cols-2 gap-2">
              {[1, 2, 3, 4].map((item) => (
                <label
                  key={item}
                  className="cursor-pointer rounded-xl border-2 p-2.5 text-center text-sm font-semibold has-checked:border-primary has-checked:bg-secondary/30 has-focus-visible:outline-2 has-focus-visible:outline-ring"
                >
                  <input
                    type="radio"
                    name="race-size"
                    checked={size === item}
                    onChange={() => setSize(item)}
                    className="sr-only"
                  />
                  {item === 1 ? "Cá nhân" : `Đội ${item} người`}
                </label>
              ))}
            </div>
          </fieldset>
          {size > 1 && (
            <label className="block space-y-1.5 text-sm font-semibold">
              Tên đội
              <input
                value={name}
                maxLength={24}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ví dụ: Đội Hải Âu"
                className={field}
              />
            </label>
          )}
          <Button
            type="submit"
            size="lg"
            disabled={pending || (size > 1 && !name.trim())}
            className="w-full rounded-full"
          >
            Đăng ký tham gia
          </Button>
        </form>
        <ActionNotice error={error} message={message} />
      </div>
    );
  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-success">Bạn đã đăng ký</p>
        <p className="text-lg font-bold break-words">{entry.name}</p>
      </div>
      {entry.size > 1 && (
        <ul className="space-y-1.5 text-sm" aria-label="Thành viên đội">
          {entry.members.map((item) => (
            <li key={item.id} className="flex items-center gap-2">
              {item.name}
              {item.id === entry.captainId && (
                <Crown
                  className="size-4 text-accent-strong"
                  aria-label="Đội trưởng"
                />
              )}
            </li>
          ))}
          {entry.invited.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-2 text-muted-foreground"
            >
              <span className="italic">{item.name} · chờ trả lời</span>
              {entry.captain && (
                <button
                  type="button"
                  aria-label={`Hủy lời mời ${item.name}`}
                  disabled={pending}
                  onClick={() =>
                    void run(() => cancelRaceInviteAction(slug, item.id))
                  }
                  className="grid size-8 place-items-center rounded-full hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <X className="size-4" aria-hidden />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {entry.captain && entry.members.length < entry.size && (
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            if (await run(() => inviteRaceAction(slug, email))) setEmail("");
          }}
          className="space-y-2"
        >
          <label className="block space-y-1.5 text-sm font-semibold">
            Mời bạn cùng đội
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email học viên"
              autoComplete="off"
              className={field}
            />
          </label>
          <Button
            type="submit"
            variant="outline"
            disabled={pending || !email.trim()}
            className="w-full rounded-full"
          >
            <UserPlus className="size-4" aria-hidden />
            Mời vào đội
          </Button>
        </form>
      )}
      <Button
        size="lg"
        disabled={pending}
        onClick={() => void go()}
        className="w-full rounded-full"
      >
        <Sailboat className="size-5" aria-hidden />
        {racing ? "Đội đang đua, vào ngay" : "Vào đua"}
      </Button>
      <ActionNotice error={error} message={message} />
      <ConfirmButton
        variant="ghost"
        danger
        className="w-full rounded-full text-muted-foreground"
        disabled={racing}
        title={entry.size > 1 ? "Rời đội?" : "Hủy đăng ký?"}
        description="Thành tích đã đua vẫn được giữ trên bảng xếp hạng. Bạn đăng ký lại được bất cứ lúc nào."
        confirmLabel={entry.size > 1 ? "Rời đội" : "Hủy đăng ký"}
        action={() => leaveRaceAction(slug)}
      >
        <LogOut className="size-4" aria-hidden />
        {entry.size > 1 ? "Rời đội" : "Hủy đăng ký"}
      </ConfirmButton>
    </div>
  );
}
