"use client";

import { useState } from "react";
import {
  CloudLightning,
  Flag,
  Timer,
  Trophy,
  Users,
  Wind,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useContestAction } from "@/features/admin/components/use-action";
import { cn } from "@/lib/utils";
import { stopRaceAction } from "../actions";
import type { RaceState } from "../race/service";
import { LiveLost } from "./live-parts";
import { RaceLobby } from "./race-lobby";
import { RacePlay } from "./race-play";
import { RaceReview } from "./race-review";
import { RaceScene } from "./race-scene";
import { useRace, useServerClock } from "./use-race";

const clock = (ms: number) => {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

/** Cuộc đua che phần hình của phòng họp; tiếng nói vẫn chạy bên dưới. */
export function RaceView({
  url,
  classroomId = "",
  teacher,
  onClose,
  onEnded,
  closeLabel = "Về phòng học",
  onAgain,
}: {
  /** Nơi hỏi trạng thái và gửi câu trả lời. */
  url: string;
  /** Chỉ có khi đua trong phòng học: phòng chờ và nút dừng của giảng viên. */
  classroomId?: string;
  teacher: boolean;
  onClose: () => void;
  onEnded: () => Promise<void>;
  closeLabel?: string;
  /** Cuộc thi: đua lại ngay. */
  onAgain?: () => Promise<void>;
}) {
  const { race, lost, offset, act } = useRace(url);
  const [again, setAgain] = useState(false);
  const { pending, error, run } = useContestAction();
  const [review, setReview] = useState(false);
  if (!race)
    return (
      <div className="m-auto p-6 text-sm" role="status">
        {lost ? <LiveLost /> : "Đang mở đường đua..."}
      </div>
    );
  return (
    <section
      aria-label="Đua code"
      className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-background text-foreground"
    >
      {race.lobby ? (
        <RaceLobby
          classroomId={classroomId}
          race={race}
          lobby={race.lobby}
          teacher={teacher}
          act={act}
          refresh={onEnded}
        />
      ) : (
        <>
          <div className="relative min-h-56 flex-1">
            <Track key={race.id} race={race} offset={offset} />
            <div className="absolute right-3 bottom-3 z-10 flex gap-2 sm:top-3 sm:bottom-auto">
              {race.ended ? (
                <>
                  <Button
                    type="button"
                    onClick={() => setReview(!review)}
                    className="rounded-full"
                  >
                    {review ? "Xem bục vinh danh" : "Chữa bài"}
                  </Button>
                  {onAgain && (
                    <Button
                      type="button"
                      disabled={again}
                      onClick={async () => {
                        setAgain(true);
                        setReview(false);
                        await onAgain();
                        setAgain(false);
                      }}
                      className="rounded-full"
                    >
                      Đua lại
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={onClose}
                    className="rounded-full"
                  >
                    <X className="size-4" aria-hidden />
                    {closeLabel}
                  </Button>
                </>
              ) : (
                teacher && (
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={pending}
                    onClick={async () => {
                      await run(() => stopRaceAction(classroomId));
                      await onEnded();
                    }}
                    className="rounded-full"
                  >
                    <Flag className="size-4" aria-hidden />
                    Dừng đua
                  </Button>
                )
              )}
            </div>
            {(error || lost) && (
              <p
                role="alert"
                className="absolute inset-x-3 bottom-3 rounded-xl bg-background/95 p-2 text-center text-sm text-destructive"
              >
                {error || "Mất kết nối, đang thử lại..."}
              </p>
            )}
            {race.ended && review && race.review && <RaceReview race={race} />}
          </div>
          {!teacher && !race.ended && (
            <div className="max-h-[60%] shrink-0 overflow-y-auto border-t">
              <RacePlay race={race} offset={offset} act={act} />
            </div>
          )}
        </>
      )}
    </section>
  );
}

function Track({ race, offset }: { race: RaceState; offset: number }) {
  const now = useServerClock(offset);
  const toStart = Math.ceil((race.startsAt - now) / 1000);
  const counting = !race.ended && toStart > 0;
  const justGo = !race.ended && !counting && now - race.startsAt < 1200;
  return (
    <>
      <RaceScene race={race} started={!counting} />
      <div className="pointer-events-none absolute top-3 left-3 w-56 max-w-[60%] space-y-2 sm:w-64">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-background/90 px-3 py-2 text-sm font-bold">
          <span className="truncate">{race.title}</span>
          {race.ended ? (
            <Trophy className="size-4 text-accent-strong" aria-hidden />
          ) : (
            <span className="flex items-center gap-1 tabular-nums">
              <Timer className="size-4" aria-hidden />
              {clock(race.endsAt - Math.max(now, race.startsAt))}
            </span>
          )}
        </div>
        <ol
          aria-label="Bảng xếp hạng"
          className="space-y-1 rounded-xl bg-background/90 p-2 text-sm"
        >
          {race.racers.length === 0 && (
            <li className="px-1 text-muted-foreground">
              Đang chờ học viên vào đua...
            </li>
          )}
          {race.racers.slice(0, 8).map((item, index) => (
            <li
              key={item.id}
              className={cn(
                "flex items-center gap-2 rounded-lg px-1.5 py-0.5",
                index > 2 && "hidden sm:flex",
                item.id === race.mine?.id && "bg-secondary font-bold",
              )}
            >
              <span className="w-4 text-right font-bold tabular-nums">
                {index + 1}
              </span>
              <span
                className="min-w-0 flex-1 truncate"
                title={item.crew.join(", ")}
              >
                {item.name}
              </span>
              {item.crew.length > 1 && (
                <span className="flex items-center text-xs tabular-nums">
                  <Users className="size-3.5" aria-hidden />
                  {item.crew.length}
                </span>
              )}
              {race.ended && item.bot ? null : race.ended ? (
                <span className="text-xs font-bold text-accent-strong tabular-nums">
                  +{item.xp} XP
                </span>
              ) : item.stuck ? (
                <CloudLightning
                  className="size-4 text-destructive"
                  aria-label="Đang gặp bão"
                />
              ) : (
                item.streak >= 3 && (
                  <Wind
                    className="size-4 text-accent-strong"
                    aria-label="Căng buồm"
                  />
                )
              )}
              <span className="w-10 text-right text-xs tabular-nums">
                {item.finishMs !== null
                  ? clock(item.finishMs)
                  : `${Math.round((item.distance / race.goal) * 100)}%`}
              </span>
            </li>
          ))}
        </ol>
      </div>
      {(counting || justGo) && (
        <div
          role="status"
          className="pointer-events-none absolute inset-0 grid place-items-center"
        >
          <p
            key={counting ? toStart : "go"}
            className="animate-race-pop rounded-full bg-foreground/75 px-10 py-4 text-center font-extrabold text-primary-foreground motion-reduce:animate-none"
          >
            {counting && toStart > 3 ? (
              <span className="text-2xl">Chuẩn bị giong buồm</span>
            ) : (
              <span className="text-8xl tabular-nums">
                {counting ? toStart : "Đua!"}
              </span>
            )}
          </p>
        </div>
      )}
    </>
  );
}
