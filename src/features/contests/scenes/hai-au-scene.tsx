"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight,
  Construction,
  Eye,
  RotateCcw,
  Search,
  Undo2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ClueButton } from "./clue-button";
import {
  CARGO,
  cargo,
  EXTRA_CLUES,
  sideName,
  startLoading,
  swap,
  toggleDock,
} from "./hai-au-data";
import type { World } from "./hai-au-world";

const TOTAL = CARGO.length + EXTRA_CLUES.length;
const isCargo = (id: string | null) =>
  Boolean(id && CARGO.some((item) => item.id === id));

/**
 * Hiện trường 3D của tàu Hải Âu: bấm vào vật để đọc dữ kiện, thử dời container để xem tàu
 * nghiêng ra sao. Cảnh không báo đúng sai. Danh sách nút bên dưới cho đủ dữ kiện nên vẫn làm
 * bài được bằng bàn phím hoặc khi máy không chạy được WebGL.
 */
export default function HaiAuScene() {
  const host = useRef<HTMLDivElement>(null);
  const world = useRef<World | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "none">("loading");
  const [loading, setLoading] = useState(startLoading);
  const [selected, setSelected] = useState<string | null>(null);
  const [swapping, setSwapping] = useState<string | null>(null);
  const [seen, setSeen] = useState<string[]>([]);

  const onBoard = (id: string) => loading.slots.includes(id);

  function pick(id: string) {
    if (swapping && isCargo(id) && id !== swapping && onBoard(id)) {
      setLoading(swap(loading, swapping, id));
      setSwapping(null);
    } else if (id === swapping) setSwapping(null);
    setSelected(id);
    setSeen((list) => (list.includes(id) ? list : [...list, id]));
  }
  const latestPick = useRef(pick);
  useEffect(() => {
    latestPick.current = pick;
  });

  useEffect(() => {
    let alive = true;
    const element = host.current;
    if (!element) return;
    import("./hai-au-world")
      .then(({ createWorld }) => {
        if (!alive) return;
        world.current = createWorld(element, {
          onPick: (id) => latestPick.current(id),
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
    if (status === "ready") world.current?.setLoading(loading);
  }, [status, loading]);
  useEffect(() => {
    if (status === "ready") world.current?.select(selected);
  }, [status, selected]);

  const item = isCargo(selected) ? cargo(selected!) : null;
  const clue = EXTRA_CLUES.find((entry) => entry.id === selected);
  const changed =
    loading.dock.length > 0 ||
    loading.slots.some((id, index) => id !== CARGO[index].id);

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
          Đã xem {seen.length}/{TOTAL} dữ kiện
        </p>
        <button
          type="button"
          onClick={() => world.current?.resetView()}
          className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1.5 text-xs font-semibold hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          Góc nhìn đầu
        </button>
        {swapping && (
          <p className="pointer-events-none absolute inset-x-3 bottom-3 rounded-xl bg-primary px-4 py-2 text-center text-sm font-semibold text-primary-foreground">
            Chọn container để đổi chỗ với {swapping}
          </p>
        )}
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
          {CARGO.map((entry) => (
            <ClueButton
              key={entry.id}
              active={selected === entry.id}
              seen={seen.includes(entry.id)}
              onClick={() => pick(entry.id)}
              label={entry.id}
              color={`#${entry.color.toString(16).padStart(6, "0")}`}
            />
          ))}
          {EXTRA_CLUES.map((entry) => (
            <ClueButton
              key={entry.id}
              active={selected === entry.id}
              seen={seen.includes(entry.id)}
              onClick={() => pick(entry.id)}
              label={entry.label}
            />
          ))}
        </div>
        <div
          aria-live="polite"
          className="min-h-24 rounded-xl bg-secondary/30 p-4 text-sm"
        >
          {item ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold">
                  Container {item.id} · {item.goods}
                </p>
                <p className="mt-0.5 font-mono text-2xl font-bold text-primary tabular-nums">
                  {item.kg.toLocaleString("fr-FR")} kg
                </p>
                <p className="text-muted-foreground">
                  {onBoard(item.id)
                    ? `Đang ở ${sideName(loading.slots.indexOf(item.id) < 3 ? "port" : "starboard")}`
                    : "Đang ở trên bến"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!onBoard(item.id)}
                  aria-pressed={swapping === item.id}
                  onClick={() =>
                    setSwapping(swapping === item.id ? null : item.id)
                  }
                >
                  <ArrowLeftRight className="size-4" aria-hidden />
                  Đổi chỗ
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSwapping(null);
                    setLoading(toggleDock(loading, item.id));
                  }}
                >
                  <Construction className="size-4" aria-hidden />
                  {onBoard(item.id) ? "Bốc xuống bến" : "Đưa lên tàu"}
                </Button>
              </div>
            </div>
          ) : clue ? (
            <>
              <p className="font-semibold">{clue.label}</p>
              <p className="mt-1 leading-6">{clue.text}</p>
            </>
          ) : (
            <p className="flex items-center gap-2 text-muted-foreground">
              <Eye className="size-4 shrink-0" aria-hidden />
              Kéo để xoay, cuộn để phóng to, bấm vào vật để đọc dữ kiện.
            </p>
          )}
        </div>
        <div className="flex min-h-9 flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            Dời thử không tính là trả lời và không báo đúng sai.
          </p>
          {changed && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setLoading(startLoading());
                setSwapping(null);
              }}
            >
              <Undo2 className="size-4" aria-hidden />
              Xếp lại như ban đầu
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
