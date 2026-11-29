import { getContestAdmin } from "@/features/admin/contest-read";
import { fail } from "@/lib/api-response";

/** Ô bắt đầu bằng = + - @ bị Excel hiểu là công thức, nên chèn dấu nháy đơn. */
const cell = (value: string | number | null) => {
  const text = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { contest, participants } = await getContestAdmin(
      (await params).slug,
    );
    const lines = [
      [
        "Họ tên",
        "Email",
        "Đăng ký lúc",
        "Trạng thái",
        "Vòng",
        "Điểm vòng",
        "Hạng",
        "Số cảnh báo",
      ],
      ...participants.map((item) => [
        item.name,
        item.email,
        new Date(+item.joinedAt + 7 * 3_600_000)
          .toISOString()
          .slice(0, 16)
          .replace("T", " "),
        item.stateNote,
        item.lastRound,
        item.totalScore,
        item.rank,
        item.violations,
      ]),
    ];
    return new Response(
      "﻿" + lines.map((line) => line.map(cell).join(",")).join("\r\n"),
      {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="thi-sinh-${contest.slug}.csv"`,
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    return fail(error);
  }
}
