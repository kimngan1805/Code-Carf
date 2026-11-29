import { notFound } from "next/navigation";
import { ExerciseEditor } from "@/features/exercises/components/exercise-editor";
import { getContestAdmin } from "@/features/admin/contest-read";

export const metadata = { title: "Soạn đề thi · Code Carf" };

export default async function ContestExercisePage({
  params,
}: {
  params: Promise<{ slug: string; stageNumber: string }>;
}) {
  const { slug, stageNumber } = await params;
  const { stages } = await getContestAdmin(slug);
  const stage = stages.find((item) => String(item.number) === stageNumber);
  if (!stage) notFound();

  if (stage.locked)
    return (
      <p className="rounded-2xl border bg-background p-6 text-sm">
        Chặng {stage.number} đã mở nên đề đã khóa, không sửa được nữa.
      </p>
    );
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">
        Thêm bài vào chặng {stage.number}: {stage.name}
      </h2>
      <ExerciseEditor
        contest={{
          stageId: stage.id,
          back: `/admin/contests/${slug}/exercises`,
        }}
      />
    </div>
  );
}
