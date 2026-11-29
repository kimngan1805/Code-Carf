import {
  QuickScheduleForm,
  StageForm,
} from "@/features/admin/components/schedule-forms";
import { getContestAdmin } from "@/features/admin/contest-read";

export const metadata = { title: "Lịch thi · Code Carf" };

export default async function ContestSchedulePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { contest, stages, started, now } = await getContestAdmin(
    (await params).slug,
  );
  const first = stages[0]?.opensAt;
  return (
    <div className="space-y-4">
      {!started && (
        <QuickScheduleForm
          contestId={contest.id}
          defaultOpensAt={new Date(
            first && +first > now ? +first : now + 3_600_000,
          ).toISOString()}
        />
      )}
      <p className="rounded-xl bg-secondary/40 p-4 text-sm leading-6 text-primary">
        Giờ Việt Nam. Điểm xếp hạng là{" "}
        <strong>tổng điểm các chặng trong vòng</strong>, bằng điểm thì ai làm
        nhanh hơn đứng trên. Đặt &quot;Lấy top&quot; ở chặng cuối mỗi vòng; bằng
        cả điểm lẫn thời gian ở ranh giới thì cùng đi tiếp. Hết khung giờ, hệ
        thống tự chốt kết quả.
      </p>
      {stages.map((stage, index) => (
        <StageForm
          key={stage.id}
          stage={{
            id: stage.id,
            number: stage.number,
            name: stage.name,
            round: stage.round,
            opensAt: stage.opensAt?.toISOString() ?? null,
            closesAt: stage.closesAt?.toISOString() ?? null,
            durationMinutes: stage.durationMinutes,
            advanceTop: stage.advanceTop,
            phase: stage.phase,
            position: stage.position,
            total: stage.total,
            last: index === stages.length - 1,
          }}
        />
      ))}
    </div>
  );
}
