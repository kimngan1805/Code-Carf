"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, RotateCcw, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { ClueButton } from "./clue-button";
import type { CreateWorld, SceneInfo, SceneWorld } from "./scene-info";

/**
 * Khung hiện trường chung: cảnh 3D, nút dữ kiện và thanh kéo thử nghiệm. Nút dữ kiện chứa đủ
 * thông tin nên vẫn làm bài được bằng bàn phím hoặc khi máy không chạy được WebGL.
 */
export function WorldScene({
  info,
  load,
}: {
  info: SceneInfo;
  load: () => Promise<{ createWorld: CreateWorld }>;
}) {
  const host = useRef<HTMLDivElement>(null);
  const world = useRef<SceneWorld | null>(null);
  const loader = useRef(load);
  const [status, setStatus] = useState<"loading" | "ready" | "none">("loading");
  const [values, setValues] = useState(() =>
    info.controls.map((item) => item.start),
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [seen, setSeen] = useState<string[]>([]);

  function pick(id: string) {
    setSelected(id);
    setSeen((list) => (list.includes(id) ? list : [...list, id]));
  }
  useEffect(() => {
    let alive = true;
    const element = host.current;
    if (!element) return;
    loader
      .current()
      .then(({ createWorld }) => {
        if (!alive) return;
        world.current = createWorld(element, {
          onPick: pick,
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
    if (status === "ready") world.current?.set(values);
  }, [status, values]);
  useEffect(() => {
    if (status === "ready") world.current?.select(selected);
  }, [status, selected]);

  const clue = info.clues.find((item) => item.id === selected);
  return (
    <section
      aria-label="Hiện trường 3D"
      className="overflow-hidden rounded-2xl border bg-background"
    >
      <div
        className={cn(
          "relative h-[clamp(17rem,46vh,32rem)] bg-brand-sky-light/40",
          status === "none" && "hidden",
        )}
      >
        <div ref={host} className="absolute inset-0" />
        {status === "loading" && (
          <p className="absolute inset-0 grid place-items-center text-sm font-semibold text-primary">
            Đang dựng hiện trường...
          </p>
        )}
        <p className="pointer-events-none absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1.5 text-xs font-semibold">
          <Search className="size-3.5 text-primary" aria-hidden />
          Đã xem {seen.length}/{info.clues.length} dữ kiện
        </p>
        <button
          type="button"
          onClick={() => world.current?.resetView()}
          className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1.5 text-xs font-semibold hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          Góc nhìn đầu
        </button>
      </div>
      {status === "none" && (
        <p className="border-b bg-warning/10 p-4 text-sm">
          Máy này không hiện được cảnh 3D. Các nút bên dưới có đủ dữ kiện để làm
          bài.
        </p>
      )}
      <div className="space-y-3 p-4">
        <div
          role="group"
          aria-label="Dữ kiện tại hiện trường"
          className="flex flex-wrap gap-2"
        >
          {info.clues.map((item) => (
            <ClueButton
              key={item.id}
              active={selected === item.id}
              seen={seen.includes(item.id)}
              onClick={() => pick(item.id)}
              label={item.label}
              color={item.color}
            />
          ))}
        </div>
        <div
          aria-live="polite"
          className="min-h-20 rounded-xl bg-secondary/30 p-4 text-sm leading-6"
        >
          {clue ? (
            <>
              <p className="font-semibold">{clue.label}</p>
              <p>{clue.text}</p>
            </>
          ) : (
            <p className="flex items-start gap-2 text-muted-foreground">
              <Eye className="mt-1 size-4 shrink-0" aria-hidden />
              {info.hint}
            </p>
          )}
        </div>
        {info.controls.map((item, index) => (
          <label
            key={item.label}
            className="grid grid-cols-[6.5rem_1fr_5.5rem] items-center gap-3 text-sm font-semibold"
          >
            {item.label}
            <input
              type="range"
              min={item.min}
              max={item.max}
              value={values[index]}
              onChange={(event) => {
                const next = Number(event.target.value);
                setValues((list) =>
                  list.map((value, at) => (at === index ? next : value)),
                );
              }}
              className="w-full accent-primary"
            />
            <span className="text-right font-mono text-xs tabular-nums">
              {item.show?.(values[index]) ?? values[index]}
            </span>
          </label>
        ))}
        {info.readout && (
          <p aria-live="polite" className="text-sm tabular-nums">
            {info.readout(values)}
          </p>
        )}
      </div>
    </section>
  );
}
