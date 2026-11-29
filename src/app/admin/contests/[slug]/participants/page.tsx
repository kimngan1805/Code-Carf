import { ParticipantTable } from "@/features/admin/components/participant-table";
import { getContestAdmin } from "@/features/admin/contest-read";
import { formatContestDate } from "@/features/contests/time";

export const metadata = { title: "Thí sinh · Code Carf" };

export default async function ContestParticipantsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { contest, participants, stages } = await getContestAdmin(slug);
  return (
    <ParticipantTable
      contestId={contest.id}
      slug={slug}
      threshold={contest.violationThreshold}
      canAdd={!stages[0]?.finalizedAt}
      rows={participants.map(({ joinedAt, ...item }) => ({
        ...item,
        joined: `đăng ký ${formatContestDate(joinedAt)}`,
      }))}
    />
  );
}
