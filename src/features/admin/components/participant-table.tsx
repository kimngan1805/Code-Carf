"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Ban,
  Download,
  Eye,
  Flag,
  RotateCcw,
  UserMinus,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  addParticipantAction,
  removeParticipantAction,
  setDisqualifiedAction,
} from "../contest-actions";
import { ConfirmButton } from "./confirm-button";
import { fieldClass } from "./local-time";
import { ActionNotice } from "./notice";
import { useContestAction } from "./use-action";

export type ParticipantRow = {
  userId: string;
  name: string;
  email: string;
  joined: string;
  started: boolean;
  violations: number;
  flagged: boolean;
  disqualifiedReason: string | null;
  state: string;
  stateNote: string;
  lastRound: string;
  totalScore: number | null;
  rank: number | null;
};

const FILTERS = [
  ["all", "Tất cả"],
  ["active", "Còn thi"],
  ["working", "Đang làm bài"],
  ["eliminated", "Đã dừng"],
  ["flagged", "Cần xem xét"],
  ["disqualified", "Truất quyền"],
] as const;
type Filter = (typeof FILTERS)[number][0];

const TONES: Record<string, string> = {
  registered: "bg-muted text-muted-foreground",
  waiting: "bg-brand-sky-light/50 text-primary",
  working: "bg-success/15 text-success",
  submitted: "bg-primary/10 text-primary",
  finished: "bg-primary text-primary-foreground",
  eliminated: "bg-muted text-muted-foreground",
  disqualified: "bg-destructive/10 text-destructive",
};

const matches = (row: ParticipantRow, filter: Filter) =>
  filter === "all" ||
  (filter === "flagged" && row.flagged) ||
  (filter === "active" &&
    !["eliminated", "disqualified"].includes(row.state)) ||
  row.state === filter;

export function ParticipantTable({
  contestId,
  slug,
  rows,
  threshold,
  canAdd,
}: {
  contestId: string;
  slug: string;
  rows: ParticipantRow[];
  threshold: number;
  canAdd: boolean;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [email, setEmail] = useState("");
  const add = useContestAction();
  const needle = query.trim().toLowerCase();
  const shown = rows.filter(
    (row) =>
      matches(row, filter) &&
      (row.name.toLowerCase().includes(needle) ||
        row.email.toLowerCase().includes(needle)),
  );
  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-2xl border bg-background p-4 lg:grid-cols-2">
        <form
          className="space-y-2"
          noValidate
          onSubmit={async (event) => {
            event.preventDefault();
            if (await add.run(() => addParticipantAction(contestId, email)))
              setEmail("");
          }}
        >
          <label htmlFor="add-email" className="text-sm font-semibold">
            Thêm thí sinh bằng email
          </label>
          <div className="flex gap-2">
            <input
              id="add-email"
              type="email"
              value={email}
              disabled={!canAdd || add.pending}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={
                canAdd ? "hocvien@vku.udn.vn" : "Chặng 1 đã chốt, hết hạn thêm"
              }
              className={fieldClass}
            />
            <Button
              type="submit"
              disabled={!canAdd || add.pending || !email.trim()}
            >
              <UserPlus className="size-4" aria-hidden />
              Thêm
            </Button>
          </div>
          <ActionNotice error={add.error} message={add.message} />
        </form>
        <div className="space-y-2">
          <label htmlFor="find-person" className="text-sm font-semibold">
            Tìm thí sinh
          </label>
          <div className="flex gap-2">
            <input
              id="find-person"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tên hoặc email"
              className={fieldClass}
            />
            <Button asChild variant="outline">
              <a href={`/admin/contests/${slug}/participants/export`}>
                <Download className="size-4" aria-hidden />
                CSV
              </a>
            </Button>
          </div>
        </div>
      </div>
      <div
        role="group"
        aria-label="Lọc thí sinh"
        className="flex flex-wrap gap-1.5"
      >
        {FILTERS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring",
              filter === key
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-background hover:bg-muted",
            )}
          >
            {label} ({rows.filter((row) => matches(row, key)).length})
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed bg-background p-8 text-center text-sm text-muted-foreground">
          Không có thí sinh phù hợp.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-background">
          <table className="w-full min-w-[58rem] text-sm">
            <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
              <tr>
                {[
                  "Thí sinh",
                  "Trạng thái",
                  "Điểm vòng",
                  "Hạng",
                  "Cảnh báo",
                  "Thao tác",
                ].map((label, index) => (
                  <th
                    key={label}
                    scope="col"
                    className={cn(
                      "px-4 py-3 font-semibold",
                      index === 5 && "text-right",
                    )}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {shown.map((row) => (
                <tr key={row.userId}>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/contests/${slug}/participants/${row.userId}`}
                      className="font-semibold text-primary hover:underline"
                    >
                      {row.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {row.email} · {row.joined}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
                        TONES[row.state],
                      )}
                    >
                      {row.stateNote}
                    </span>
                    {row.disqualifiedReason && (
                      <p className="mt-1 max-w-56 text-xs text-destructive">
                        {row.disqualifiedReason}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {row.totalScore ?? "—"}
                    {row.lastRound && (
                      <p className="text-xs whitespace-nowrap text-muted-foreground">
                        {row.lastRound}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{row.rank ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 tabular-nums",
                        row.flagged && "font-semibold text-destructive",
                      )}
                    >
                      {row.flagged && <Flag className="size-3.5" aria-hidden />}
                      {row.violations}/{threshold}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1 whitespace-nowrap [&_a]:px-2 [&_button]:px-2">
                      <Button asChild variant="ghost" size="sm">
                        <Link
                          href={`/admin/contests/${slug}/participants/${row.userId}`}
                        >
                          <Eye className="size-4" aria-hidden />
                          Bài làm
                        </Link>
                      </Button>
                      {row.state === "disqualified" ? (
                        <ConfirmButton
                          variant="ghost"
                          size="sm"
                          title={`Khôi phục quyền thi cho ${row.name}?`}
                          description="Thí sinh thi tiếp được các chặng còn lại nếu đủ điều kiện. Chặng đã chốt trong lúc bị truất quyền không được tính lại."
                          confirmLabel="Khôi phục"
                          action={() =>
                            setDisqualifiedAction(contestId, row.userId, null)
                          }
                        >
                          <RotateCcw className="size-4" aria-hidden />
                          Khôi phục
                        </ConfirmButton>
                      ) : row.started ? (
                        <ConfirmButton
                          variant="ghost"
                          size="sm"
                          className="text-destructive"
                          title={`Truất quyền thi của ${row.name}?`}
                          description="Thí sinh không vào thi được nữa và bị bỏ khỏi bảng xếp hạng chung cuộc. Bài làm được giữ lại để đối chiếu."
                          confirmLabel="Truất quyền"
                          reasonLabel="Lý do (gửi cho thí sinh)"
                          danger
                          action={(reason) =>
                            setDisqualifiedAction(contestId, row.userId, reason)
                          }
                        >
                          <Ban className="size-4" aria-hidden />
                          Truất quyền
                        </ConfirmButton>
                      ) : (
                        <ConfirmButton
                          variant="ghost"
                          size="sm"
                          className="text-destructive"
                          title={`Xóa ${row.name} khỏi danh sách?`}
                          description="Thí sinh chưa vào thi nên được xóa hẳn khỏi danh sách đăng ký."
                          confirmLabel="Xóa"
                          danger
                          action={() =>
                            removeParticipantAction(contestId, row.userId)
                          }
                        >
                          <UserMinus className="size-4" aria-hidden />
                          Xóa
                        </ConfirmButton>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
