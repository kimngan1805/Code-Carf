"use client";

import { useEffect, useRef } from "react";
import type { RaceWorld } from "@/features/contests/scenes/race-world";

const CREWS = ["Hải Âu", "Cá Voi", "Sao Biển", "Rùa Con"];

/** Đường đua chạy thử ở trang giới thiệu, chỉ để xem. */
export function RacePreview() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let alive = true;
    let world: RaceWorld | null = null;
    let timer: ReturnType<typeof setInterval>;
    const element = host.current;
    if (!element) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("@/features/contests/scenes/race-world")
      .then(({ createRace }) => {
        if (!alive) return;
        world = createRace(element, { calm });
        let step = 0;
        const draw = () => {
          world?.set(
            CREWS.map((name, index) => {
              // Mỗi vòng 14 nhịp: tiến dần tới đích rồi quay về vạch xuất phát.
              const beat = step % 14;
              return {
                id: name,
                name,
                progress: Math.min(1, (beat * (1 - index * 0.14)) / 11),
                turbo: index === 0 && beat > 3,
                stuck: index === 2 && beat === 6,
                crew: index === 0 ? 3 : 1,
                bot: index > 1,
                mine: index === 0,
              };
            }),
            true,
          );
          step += 1;
        };
        draw();
        if (!calm) timer = setInterval(draw, 1100);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
      clearInterval(timer);
      world?.dispose();
    };
  }, []);
  return (
    <div
      aria-hidden
      className="relative h-72 overflow-hidden rounded-3xl border-2 bg-brand-sky-light sm:h-96"
    >
      <div ref={host} className="absolute inset-0" />
    </div>
  );
}
