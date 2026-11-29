"use client";

import { useEffect, useRef, useState } from "react";
import type { RaceWorld } from "@/features/contests/scenes/race-world";
import type { RaceState } from "../race/service";

/** Đường đua 3D. Không có WebGL thì bảng xếp hạng bên cạnh vẫn đủ để theo dõi. */
export function RaceScene({
  race,
  started,
}: {
  race: RaceState;
  started: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const world = useRef<RaceWorld | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "none">("loading");
  useEffect(() => {
    let alive = true;
    const element = host.current;
    if (!element) return;
    import("@/features/contests/scenes/race-world")
      .then(({ createRace }) => {
        if (!alive) return;
        world.current = createRace(element, {
          calm: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
        setStatus("ready");
      })
      .catch(() => alive && setStatus("none"));
    return () => {
      alive = false;
      world.current?.dispose();
      world.current = null;
    };
  }, []);
  useEffect(() => {
    if (status !== "ready") return;
    // Thứ tự làn cố định theo lúc vào đua, đổi hạng không làm tàu nhảy làn.
    const lanes = [...race.racers].sort(
      (a, b) => a.order - b.order || a.id.localeCompare(b.id),
    );
    world.current?.set(
      lanes.map((item) => ({
        id: item.id,
        name: item.name,
        progress: item.distance / race.goal,
        turbo: item.streak >= 3,
        stuck: item.stuck && !race.ended,
        crew: Math.max(1, item.crew.length),
        bot: item.bot,
        mine: item.id === race.mine?.id,
      })),
      started && !race.ended,
    );
    if (!race.ended) return;
    // Chờ tàu cuối chạy tới đích rồi mới chuyển sang bục.
    const timer = setTimeout(
      () =>
        world.current?.celebrate(
          race.racers.filter((item) => item.distance > 0),
        ),
      1800,
    );
    return () => clearTimeout(timer);
  }, [status, race, started]);
  return (
    <div className="absolute inset-0 bg-brand-sky-light">
      <div ref={host} className="absolute inset-0" />
      {status !== "ready" && (
        <p className="absolute inset-0 grid place-items-center text-sm font-semibold text-foreground">
          {status === "loading"
            ? "Đang kéo buồm..."
            : "Máy này không hiện được cảnh 3D. Theo dõi ở bảng xếp hạng."}
        </p>
      )}
    </div>
  );
}
