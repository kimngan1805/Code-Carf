"use client";

import { useState } from "react";
import { Crown, LogOut, Sailboat, UserPlus, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useContestAction } from "@/features/admin/components/use-action";
import { cn } from "@/lib/utils";
import { launchRaceAction, stopRaceAction } from "../actions";
import type { RaceState } from "../race/service";
import type { RaceAct } from "./use-race";

const IDEAS = ["Hải Âu", "Cá Heo", "Sao Biển", "Cánh Buồm", "San Hô"];

/** Phòng chờ trước cuộc đua đội: học viên lập đội và mời bạn, giảng viên bấm xuất phát. */
export function RaceLobby({
  classroomId,
  race,
  lobby,
  teacher,
  act,
  refresh,
}: {
  classroomId: string;
  race: RaceState;
  lobby: NonNullable<RaceState["lobby"]>;
  teacher: boolean;
  act: RaceAct;
  refresh: () => Promise<void>;
}) {
  const { pending, error: actionError, run } = useContestAction();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState(
    () => `Đội ${IDEAS[Math.floor(Math.random() * IDEAS.length)]}`,
  );
  const mine = lobby.teams.find((team) =>
    team.members.some((item) => item.id === lobby.me),
  );
  const full = !!mine && mine.members.length >= race.teamSize;
  const friends = lobby.free.filter((item) => item.id !== lobby.me);
  async function send(body: Record<string, unknown>) {
    if (busy) return;
    setBusy(true);
    setError((await act(race.id, body)).error);
    setBusy(false);
  }
  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="mx-auto max-w-4xl space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-accent-strong">
              Phòng chờ · {race.title}
            </p>
            <h2 className="text-2xl font-bold text-primary">Lập đội ra khơi</h2>
            <p className="text-sm text-muted-foreground">
              Mỗi đội tối đa {race.teamSize} người, đua {race.minutes} phút.
              {race.bots > 0 && ` Có thêm ${race.bots} đội máy.`}
            </p>
          </div>
          {teacher && (
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={async () => {
                  await run(() => stopRaceAction(classroomId));
                  await refresh();
                }}
                className="rounded-full"
              >
                Hủy
              </Button>
              <Button
                type="button"
                size="lg"
                disabled={pending}
                onClick={async () => {
                  await run(() => launchRaceAction(classroomId));
                  await refresh();
                }}
                className="rounded-full"
              >
                <Sailboat className="size-5" aria-hidden />
                Xuất phát
              </Button>
            </div>
          )}
        </header>
        {(error || actionError) && (
          <p
            role="alert"
            className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive"
          >
            {error || actionError}
          </p>
        )}
        {!teacher &&
          !mine &&
          lobby.invites.map((item) => (
            <section
              key={item.teamId}
              aria-label="Lời mời vào đội"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-accent-strong p-4"
            >
              <p>
                <b>{item.from}</b> mời bạn vào <b>{item.team}</b> ({item.size}/
                {race.teamSize} người)
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void send({ op: "accept", teamId: item.teamId })
                  }
                  className="rounded-full"
                >
                  Vào đội
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() =>
                    void send({ op: "decline", teamId: item.teamId })
                  }
                  className="rounded-full"
                >
                  Từ chối
                </Button>
              </div>
            </section>
          ))}
        {!teacher && !mine && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void send({ op: "team", name });
            }}
            className="flex flex-wrap items-end gap-3 rounded-2xl border p-4"
          >
            <label className="min-w-48 flex-1 space-y-1.5 text-sm font-semibold">
              Tên đội
              <input
                value={name}
                maxLength={24}
                onChange={(event) => setName(event.target.value)}
                className="block w-full rounded-xl border-2 border-input bg-background px-3.5 py-2.5 focus-visible:border-primary focus-visible:outline-none"
              />
            </label>
            <Button
              type="submit"
              disabled={busy || !name.trim()}
              className="h-12 rounded-full"
            >
              Lập đội
            </Button>
          </form>
        )}
        {mine && (
          <section
            aria-label="Mời bạn vào đội"
            className="space-y-3 rounded-2xl border p-4"
          >
            <h3 className="font-bold">
              {full ? "Đội đã đủ người" : "Mời bạn trong phòng học"}
            </h3>
            {!full && friends.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Chưa có bạn nào khác chưa có đội. Đi một mình vẫn đua được.
              </p>
            )}
            {!full && (
              <ul className="flex flex-wrap gap-2">
                {friends.map((item) => {
                  const sent = mine.invited.some((one) => one.id === item.id);
                  return (
                    <li key={item.id}>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={busy || sent}
                        onClick={() =>
                          void send({ op: "invite", userId: item.id })
                        }
                        className="rounded-full"
                      >
                        <UserPlus className="size-4" aria-hidden />
                        {sent ? `Đã mời ${item.name}` : `Mời ${item.name}`}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}
        <section aria-label="Các đội" className="space-y-3">
          <h3 className="flex items-center gap-2 font-bold">
            <Users className="size-5 text-primary" aria-hidden />
            {lobby.teams.length} đội
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {lobby.teams.map((team) => (
              <li
                key={team.id}
                className={cn(
                  "space-y-2 rounded-2xl border-2 p-4",
                  team.id === mine?.id && "border-primary bg-secondary/30",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="min-w-0 truncate font-bold">{team.name}</p>
                  <span className="text-sm tabular-nums">
                    {team.members.length}/{race.teamSize}
                  </span>
                </div>
                <ul className="space-y-1 text-sm">
                  {team.members.map((item) => (
                    <li key={item.id} className="flex items-center gap-2">
                      {item.name}
                      {item.id === team.captainId && (
                        <Crown
                          className="size-4 text-accent-strong"
                          aria-label="Đội trưởng"
                        />
                      )}
                    </li>
                  ))}
                  {team.invited.map((item) => (
                    <li key={item.id} className="text-muted-foreground italic">
                      {item.name} · đang chờ trả lời
                    </li>
                  ))}
                </ul>
                {team.id === mine?.id && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={busy}
                    onClick={() => void send({ op: "leave" })}
                    className="rounded-full"
                  >
                    <LogOut className="size-4" aria-hidden />
                    Rời đội
                  </Button>
                )}
              </li>
            ))}
          </ul>
          {lobby.free.length > 0 && (
            <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
              <X className="mt-0.5 size-4 shrink-0" aria-hidden />
              Chưa có đội: {lobby.free.map((item) => item.name).join(", ")}. Khi
              xuất phát sẽ tự có tàu riêng.
            </p>
          )}
        </section>
        {!teacher && (
          <p role="status" className="text-center text-sm font-semibold">
            Đang chờ giảng viên cho xuất phát...
          </p>
        )}
      </div>
    </div>
  );
}
