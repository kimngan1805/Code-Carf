import Link from "next/link";
import {
  CheckCircle2,
  CircleAlert,
  ClipboardCheck,
  History,
  Megaphone,
  Trophy,
} from "lucide-react";
import { AnnounceForm } from "@/features/admin/components/announce-form";
import { StageControls } from "@/features/admin/components/stage-controls";
import { StagePhaseBadge } from "@/features/admin/components/stage-phase";
import {
  getContestAdmin,
  getContestChecklist,
  getContestLogs,
} from "@/features/admin/contest-read";
import { Countdown } from "@/features/contests/components/countdown";
import { formatContestDate } from "@/features/contests/time";
import { cn } from "@/lib/utils";

export const metadata = { title: "Điều hành cuộc thi · Code Carf" };

const panel = "rounded-2xl border bg-background p-5 sm:p-6";

export default async function ContestControlPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getContestAdmin(slug);
  const { contest, current, stages, participants, now } = data;
  const [checklist, logs] = await Promise.all([
    contest.status === "DRAFT" ? getContestChecklist(contest.id) : [],
    getContestLogs(contest.id),
  ]);
  const ready = checklist.every((item) => item.ok);
  const alive = participants.filter(
    (item) => item.state !== "eliminated" && item.state !== "disqualified",
  ).length;
  const stats = [
    { label: "Thí sinh đăng ký", value: participants.length },
    { label: "Còn trong cuộc thi", value: alive },
    {
      label: "Chặng đã chốt",
      value: `${stages.filter((stage) => stage.finalizedAt).length}/${stages.length}`,
    },
    {
      label: "Cần xem xét vi phạm",
      value: participants.filter((item) => item.flagged).length,
    },
  ];
  const target =
    current?.phase === "open"
      ? { label: `Chặng ${current.number} đóng sau`, at: current.closesAt }
      : current?.phase === "upcoming"
        ? { label: `Chặng ${current.number} mở sau`, at: current.opensAt }
        : null;
  return (
    <div className="space-y-5">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border bg-background p-4"
          >
            <dt className="text-xs text-muted-foreground">{item.label}</dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>

      {contest.status === "DRAFT" ? (
        <section className={panel} aria-labelledby="checklist-title">
          <h2
            id="checklist-title"
            className="flex items-center gap-2 text-lg font-bold"
          >
            <ClipboardCheck className="size-5 text-primary" aria-hidden />
            Kiểm tra trước khi xuất bản
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {ready
              ? "Mọi thứ đã sẵn sàng. Bấm Xuất bản ở góc trên để mở cuộc thi."
              : `Còn ${checklist.filter((item) => !item.ok).length} việc cần làm.`}
          </p>
          <ul className="mt-4 grid gap-2 md:grid-cols-2">
            {checklist.map((item) => (
              <li
                key={item.label}
                className={cn(
                  "flex gap-3 rounded-xl border p-3 text-sm",
                  item.ok
                    ? "border-success/30 bg-success/5"
                    : "border-warning/40 bg-warning/10",
                )}
              >
                {item.ok ? (
                  <CheckCircle2
                    className="size-5 shrink-0 text-success"
                    aria-label="Đạt"
                  />
                ) : (
                  <CircleAlert
                    className="size-5 shrink-0 text-warning"
                    aria-label="Chưa đạt"
                  />
                )}
                <span>
                  <span className="font-semibold">{item.label}</span>
                  {!item.ok && (
                    <span className="block text-muted-foreground">
                      {item.hint}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : current ? (
        <section
          className="rounded-3xl border-2 border-primary bg-background p-5 shadow-[6px_6px_0_0_var(--brand-blue)] sm:p-6"
          aria-labelledby="live-title"
        >
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold tracking-wider text-accent-strong uppercase">
                  {current.round} · chặng {current.position}/{current.total}
                </p>
                <StagePhaseBadge phase={current.phase} />
              </div>
              <h2 id="live-title" className="mt-1 text-2xl font-bold">
                Chặng {current.number}: {current.name}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatContestDate(current.opensAt)} –{" "}
                {formatContestDate(current.closesAt)} · làm{" "}
                {current.durationMinutes} phút · {current.exercises.length} bài
                {current.advanceTop ? ` · lấy top ${current.advanceTop}` : ""}
              </p>
            </div>
            {target?.at && (
              <div className="rounded-2xl bg-secondary/40 px-5 py-3 text-center text-primary">
                <p className="text-xs font-semibold">{target.label}</p>
                <Countdown
                  key={+target.at}
                  target={+target.at}
                  serverNow={now}
                />
              </div>
            )}
          </div>
          <dl className="my-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Đủ điều kiện", current.eligible ?? "Chờ chốt"],
              ["Đã vào thi", current.entered],
              ["Đang làm bài", current.working],
              ["Đã nộp đủ bài", current.submitted],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-muted/60 p-3">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="text-xl font-bold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <StageControls
            key={current.id + current.phase}
            stage={{
              id: current.id,
              number: current.number,
              phase: current.phase,
              working: current.working,
              advanceTop: current.advanceTop,
            }}
          />
        </section>
      ) : (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-primary bg-background p-6 shadow-[6px_6px_0_0_var(--brand-blue)]">
          <div className="flex items-center gap-4">
            <Trophy className="size-10 text-brand-orange" aria-hidden />
            <div>
              <h2 className="text-xl font-bold">Cuộc thi đã kết thúc</h2>
              <p className="text-sm text-muted-foreground">
                Tất cả các chặng đã chốt kết quả.
              </p>
            </div>
          </div>
          <Link
            href={`/admin/contests/${slug}/results`}
            className="font-semibold text-primary hover:underline"
          >
            Xem bảng chung cuộc
          </Link>
        </section>
      )}

      <section className={panel} aria-labelledby="stages-title">
        <h2 id="stages-title" className="text-lg font-bold">
          Tiến độ {stages.length} chặng
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[46rem] text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr>
                {[
                  "Chặng",
                  "Vòng",
                  "Khung giờ",
                  "Vào thi",
                  "Đi tiếp",
                  "Trạng thái",
                ].map((label) => (
                  <th
                    key={label}
                    scope="col"
                    className="pr-4 pb-2 font-semibold"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {stages.map((stage) => (
                <tr
                  key={stage.id}
                  className={cn(stage.id === current?.id && "bg-secondary/20")}
                >
                  <td className="py-2.5 pr-4 font-semibold">
                    {stage.number}. {stage.name}
                  </td>
                  <td className="py-2.5 pr-4">{stage.round}</td>
                  <td className="py-2.5 pr-4 text-xs whitespace-nowrap">
                    {formatContestDate(stage.opensAt)}
                  </td>
                  <td className="py-2.5 pr-4 tabular-nums">
                    {stage.entered}
                    {stage.eligible !== null ? `/${stage.eligible}` : ""}
                  </td>
                  <td className="py-2.5 pr-4 tabular-nums">
                    {stage.finalizedAt
                      ? stage.advanced
                      : stage.advanceTop
                        ? `top ${stage.advanceTop}`
                        : "—"}
                  </td>
                  <td className="py-2.5">
                    <StagePhaseBadge phase={stage.phase} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className={panel} aria-labelledby="announce-title">
          <h2
            id="announce-title"
            className="mb-3 flex items-center gap-2 text-lg font-bold"
          >
            <Megaphone className="size-5 text-primary" aria-hidden />
            Thông báo cho thí sinh
          </h2>
          <AnnounceForm
            contestId={contest.id}
            disabled={contest.status === "DRAFT"}
          />
        </section>
        <section className={panel} aria-labelledby="log-title">
          <h2
            id="log-title"
            className="mb-3 flex items-center gap-2 text-lg font-bold"
          >
            <History className="size-5 text-primary" aria-hidden />
            Nhật ký
          </h2>
          {logs.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Chưa có thao tác nào.
            </p>
          ) : (
            <ol className="max-h-72 space-y-2.5 overflow-y-auto text-sm">
              {logs.map((item) => (
                <li key={item.id} className="border-l-2 border-primary/30 pl-3">
                  <p>{item.action}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.actor} · {formatContestDate(item.createdAt)}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
