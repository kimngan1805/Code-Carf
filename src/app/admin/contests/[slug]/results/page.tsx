import { getContestResults } from "@/features/admin/contest-read";
import { OverallRanking } from "@/features/contests/components/overall-ranking";
import { StageStandings } from "@/features/contests/components/stage-standings";

export const metadata = { title: "Kết quả · Code Carf" };

export default async function ContestResultsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { overall, standings, stages } = await getContestResults(
    (await params).slug,
  );
  if (standings.length === 0)
    return (
      <p className="rounded-2xl border border-dashed bg-background p-10 text-center text-sm text-muted-foreground">
        Chưa có chặng nào chốt kết quả.
      </p>
    );
  return (
    <div className="space-y-5">
      <OverallRanking
        entries={overall}
        final={stages.every((stage) => stage.finalizedAt)}
      />
      <StageStandings key={standings.length} stages={standings} />
    </div>
  );
}
