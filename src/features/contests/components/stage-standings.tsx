"use client";

import { useState } from "react";
import { ArrowRightCircle, Medal } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatStageTime } from "./stage-time";

export type StageStandingsStage = {
  number: number;
  name: string;
  round: string;
  advanceTop: number | null;
  /** Chặng cuối vòng: đi tiếp nghĩa là vào vòng sau. */
  roundEnd: boolean;
  last: boolean;
  /** Từ chặng thứ hai của vòng, hạng tính theo điểm cộng dồn. */
  cumulative: boolean;
  entries: {
    rank: number;
    name: string;
    score: number;
    timeMs: number | null;
    totalScore: number;
    totalTimeMs: number | null;
    entered: boolean;
    advanced: boolean;
    me: boolean;
  }[];
};

const SHOWN = 50;

/**
 * Bảng xếp hạng đã chốt của từng chặng (mặc định chặng chốt gần nhất): hạng, điểm, thời gian
 * làm và ai được đi tiếp. Danh sách dài chỉ hiện top đầu, dòng của bạn luôn được giữ lại.
 */
export function StageStandings({ stages }: { stages: StageStandingsStage[] }) {
  const [selected, setSelected] = useState(stages.at(-1)?.number ?? 0);
  const stage = stages.find((item) => item.number === selected) ?? stages[0];
  if (!stage) return null;
  const shown = stage.entries.filter(
    (entry, index) => index < SHOWN || entry.me,
  );
  const advancing = stage.entries.filter((entry) => entry.advanced).length;

  return (
    <section
      aria-labelledby="stage-standings-title"
      className="space-y-4 rounded-2xl border bg-background p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-accent-strong uppercase">
            Kết quả chặng
          </p>
          <h2 id="stage-standings-title" className="text-xl font-bold">
            Chặng {stage.number} · {stage.name}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {[
              stage.round,
              `${stage.entries.length} thí sinh`,
              stage.advanceTop
                ? `lấy top ${stage.advanceTop}: ${advancing} người đi tiếp`
                : `${advancing} người đi tiếp`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <div
          role="group"
          aria-label="Chọn chặng"
          className="flex flex-wrap gap-1.5"
        >
          {stages.map((item) => (
            <button
              key={item.number}
              type="button"
              aria-pressed={item.number === stage.number}
              onClick={() => setSelected(item.number)}
              className={cn(
                "rounded-full border px-3 py-1 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring",
                item.number === stage.number
                  ? "border-primary bg-primary text-primary-foreground"
                  : "hover:bg-muted",
              )}
            >
              Chặng {item.number}
            </button>
          ))}
        </div>
      </div>

      {stage.entries.length === 0 ? (
        <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">
          Chặng này không có thí sinh nào.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[32rem] text-sm">
            <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-semibold">
                  Hạng
                </th>
                <th scope="col" className="px-4 py-2.5 font-semibold">
                  Thí sinh
                </th>
                <th
                  scope="col"
                  className="px-4 py-2.5 text-right font-semibold"
                >
                  Điểm chặng
                </th>
                {stage.cumulative && (
                  <th
                    scope="col"
                    className="px-4 py-2.5 text-right font-semibold"
                  >
                    Tổng vòng
                  </th>
                )}
                <th
                  scope="col"
                  className="px-4 py-2.5 text-right font-semibold"
                >
                  Thời gian
                </th>
                <th scope="col" className="px-4 py-2.5 font-semibold">
                  Kết quả
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {shown.map((entry, index) => (
                <tr
                  key={`${entry.rank}-${entry.name}-${index}`}
                  className={cn(entry.me && "bg-secondary/40 font-semibold")}
                >
                  <td className="px-4 py-2.5 tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      {entry.rank <= 3 && entry.totalTimeMs !== null && (
                        <Medal
                          aria-hidden
                          className={cn(
                            "size-4",
                            entry.rank === 1
                              ? "text-brand-orange"
                              : "text-muted-foreground",
                          )}
                        />
                      )}
                      {entry.rank}
                    </span>
                  </td>
                  <td className="max-w-48 truncate px-4 py-2.5">
                    {entry.name}
                    {entry.me && (
                      <span className="ml-1.5 text-xs text-primary">(bạn)</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums">
                    {entry.entered ? entry.score : "—"}
                  </td>
                  {stage.cumulative && (
                    <td className="px-4 py-2.5 text-right font-bold tabular-nums">
                      {entry.totalScore}
                    </td>
                  )}
                  <td className="px-4 py-2.5 text-right tabular-nums">
                    {formatStageTime(
                      stage.cumulative ? entry.totalTimeMs : entry.timeMs,
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    {entry.advanced ? (
                      <span className="inline-flex items-center gap-1 text-success">
                        <ArrowRightCircle aria-hidden className="size-4" />
                        {stage.last
                          ? "Hoàn thành"
                          : stage.roundEnd
                            ? "Vào vòng sau"
                            : "Đi tiếp"}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">
                        {entry.entered ? "Dừng lại" : "Không vào thi"}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {stage.entries.length > shown.length && (
        <p className="text-xs text-muted-foreground">
          Đang hiện {SHOWN} hạng đầu trên {stage.entries.length} thí sinh.
        </p>
      )}
    </section>
  );
}
