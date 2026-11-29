import Link from "next/link";
import { Code, ListChecks, Lock, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ExerciseRowActions } from "@/features/admin/components/exercise-row-actions";
import { StagePhaseBadge } from "@/features/admin/components/stage-phase";
import { getContestAdmin } from "@/features/admin/contest-read";

export const metadata = { title: "Đề thi · Code Carf" };

const DIFFICULTY = { EASY: "Dễ", MEDIUM: "Trung bình", HARD: "Khó" };

export default async function ContestExercisesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { stages } = await getContestAdmin(slug);
  const base = `/admin/contests/${slug}/exercises`;
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {stages.reduce((sum, stage) => sum + stage.exercises.length, 0)} bài,
        tổng {stages.reduce((sum, stage) => sum + stage.maxScore, 0)} điểm. Đề
        của chặng tự khóa khi chặng mở. Đề thi không hiện trong kho tài liệu của
        giảng viên.
      </p>
      {stages.map((stage) => (
        <section
          key={stage.id}
          aria-labelledby={`stage-${stage.number}`}
          className="rounded-2xl border bg-background p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-accent-strong">
                {stage.round} · {stage.maxScore} điểm
              </p>
              <h2 id={`stage-${stage.number}`} className="text-lg font-bold">
                Chặng {stage.number}: {stage.name}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <StagePhaseBadge phase={stage.phase} />
              {stage.locked ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <Lock className="size-3.5" aria-hidden />
                  Đề đã khóa
                </span>
              ) : (
                <Button asChild variant="outline" size="sm">
                  <Link
                    href={`${base}/${stage.number}/new`}
                    aria-label={`Thêm bài vào chặng ${stage.number}`}
                  >
                    <Plus className="size-4" aria-hidden />
                    Thêm bài
                  </Link>
                </Button>
              )}
            </div>
          </div>
          {stage.exercises.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">
              Chặng chưa có bài nào.
            </p>
          ) : (
            <ol className="mt-4 space-y-2">
              {stage.exercises.map((exercise, index) => {
                const quiz = exercise.kind === "QUIZ";
                const Icon = quiz ? ListChecks : Code;
                return (
                  <li
                    key={exercise.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border p-3"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-sky-light/50 text-primary">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold break-words">
                        {exercise.title}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {quiz
                          ? `Trắc nghiệm · ${exercise.items} câu`
                          : `Lập trình · ${exercise.items} test`}{" "}
                        · {DIFFICULTY[exercise.difficulty]} · {exercise.points}{" "}
                        điểm
                      </span>
                    </span>
                    {!stage.locked && (
                      <ExerciseRowActions
                        stageId={stage.id}
                        exercise={exercise}
                        editHref={`${base}/${stage.number}/${exercise.id}`}
                        first={index === 0}
                        last={index === stage.exercises.length - 1}
                      />
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      ))}
    </div>
  );
}
