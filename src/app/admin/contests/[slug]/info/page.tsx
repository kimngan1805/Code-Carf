import { ContestInfoForm } from "@/features/admin/components/info-form";
import { getContestAdmin } from "@/features/admin/contest-read";

export const metadata = { title: "Thông tin cuộc thi · Code Carf" };

export default async function ContestInfoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { contest } = await getContestAdmin((await params).slug);
  return (
    <ContestInfoForm
      contest={{
        id: contest.id,
        title: contest.title,
        description: contest.description,
        startsAt: contest.startsAt?.toISOString() ?? null,
        endsAt: contest.endsAt?.toISOString() ?? null,
        violationThreshold: contest.violationThreshold,
      }}
    />
  );
}
