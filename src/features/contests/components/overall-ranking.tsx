import { Crown, Medal } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatStageTime } from "./stage-time";

export type OverallEntry = {
  userId: string;
  name: string;
  rank: number;
  round: string;
  totalScore: number;
  totalTimeMs: number | null;
  me?: boolean;
};

/** Bảng chung cuộc: ba hạng đầu trên bục, còn lại là danh sách. */
export function OverallRanking({
  entries,
  final,
}: {
  entries: OverallEntry[];
  final: boolean;
}) {
  if (entries.length === 0) return null;
  const podium = entries.filter((entry) => entry.rank <= 3).slice(0, 3);
  const order = [podium[1], podium[0], podium[2]].filter(Boolean);
  return (
    <section
      aria-labelledby="overall-title"
      className="space-y-5 rounded-3xl border-2 border-primary bg-background p-5 shadow-[6px_6px_0_0_var(--brand-blue)] sm:p-6"
    >
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-accent-strong uppercase">
          {final ? "Kết quả cuối cùng" : "Tạm tính đến chặng vừa chốt"}
        </p>
        <h2 id="overall-title" className="text-xl font-bold">
          Bảng xếp hạng chung cuộc
        </h2>
      </div>
      {final && podium.length > 0 && (
        <ol className="grid grid-cols-3 items-end gap-2 sm:gap-4">
          {order.map((entry) => (
            <li
              key={entry.userId}
              className={cn(
                "flex flex-col items-center rounded-t-2xl border-2 border-b-0 px-2 pt-4 text-center",
                entry === podium[0]
                  ? "min-h-60 sm:min-h-44 border-brand-orange bg-brand-orange/10"
                  : entry === podium[1]
                    ? "min-h-54 sm:min-h-36 border-primary/40 bg-brand-sky-light/30"
                    : "min-h-50 sm:min-h-32 border-primary/25 bg-muted/60",
              )}
            >
              {entry === podium[0] ? (
                <Crown className="size-8 text-brand-orange" aria-hidden />
              ) : (
                <Medal className="size-7 text-primary" aria-hidden />
              )}
              <span className="text-2xl font-black">#{entry.rank}</span>
              <span className="max-w-full font-bold break-words">
                {entry.name}
              </span>
              <span className="pb-3 text-sm text-muted-foreground tabular-nums">
                {entry.totalScore} điểm · {formatStageTime(entry.totalTimeMs)}
              </span>
            </li>
          ))}
        </ol>
      )}
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[30rem] text-sm">
          <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
            <tr>
              {[
                "Hạng",
                "Thí sinh",
                "Vào sâu nhất",
                "Điểm vòng",
                "Thời gian",
              ].map((label) => (
                <th
                  key={label}
                  scope="col"
                  className="px-4 py-2.5 font-semibold"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {entries.slice(0, 100).map((entry) => (
              <tr
                key={entry.userId}
                className={cn(entry.me && "bg-secondary/40 font-semibold")}
              >
                <td className="px-4 py-2.5 tabular-nums">{entry.rank}</td>
                <td className="px-4 py-2.5">
                  {entry.name}
                  {entry.me && (
                    <span className="ml-1.5 text-xs text-primary">(bạn)</span>
                  )}
                </td>
                <td className="px-4 py-2.5">{entry.round}</td>
                <td className="px-4 py-2.5 tabular-nums">{entry.totalScore}</td>
                <td className="px-4 py-2.5 tabular-nums">
                  {formatStageTime(entry.totalTimeMs)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
