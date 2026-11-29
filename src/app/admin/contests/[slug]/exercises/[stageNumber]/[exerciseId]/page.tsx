import { notFound } from "next/navigation";
import { ExerciseEditor } from "@/features/exercises/components/exercise-editor";
import {
  getContestAdmin,
  getContestExercise,
} from "@/features/admin/contest-read";

export const metadata = { title: "Soạn đề thi · Code Carf" };

export default async function ContestExercisePage({
  params,
}: {
  params: Promise<{ slug: string; stageNumber: string; exerciseId: string }>;
}) {
  const { slug, stageNumber, exerciseId } = await params;
  const { stages } = await getContestAdmin(slug);
  const stage = stages.find((item) => String(item.number) === stageNumber);
  if (!stage) notFound();
  const exercise = await getContestExercise(stage.id, exerciseId);
  if (!exercise || !stage.exercises.some((item) => item.id === exerciseId))
    notFound();
  if (stage.locked)
    return (
      <p className="rounded-2xl border bg-background p-6 text-sm">
        Chặng {stage.number} đã mở nên đề đã khóa, không sửa được nữa.
      </p>
    );
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">
        Sửa bài của chặng {stage.number}: {stage.name}
      </h2>
      <ExerciseEditor
        contest={{
          stageId: stage.id,
          back: `/admin/contests/${slug}/exercises`,
        }}
        exercise={exercise}
      />
    </div>
  );
}
