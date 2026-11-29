"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  deleteContestExerciseAction,
  moveContestExerciseAction,
} from "../contest-actions";
import { ConfirmButton } from "./confirm-button";
import { useContestAction } from "./use-action";

export function ExerciseRowActions({
  stageId,
  exercise,
  editHref,
  first,
  last,
}: {
  stageId: string;
  exercise: { id: string; title: string };
  editHref: string;
  first: boolean;
  last: boolean;
}) {
  const { pending, error, run } = useContestAction();
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-1">
        {(
          [
            ["up", first, ArrowUp, "Đưa lên"],
            ["down", last, ArrowDown, "Đưa xuống"],
          ] as const
        ).map(([direction, edge, Icon, label]) => (
          <Button
            key={direction}
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            disabled={edge || pending}
            aria-label={`${label}: ${exercise.title}`}
            onClick={() =>
              run(() =>
                moveContestExerciseAction(stageId, exercise.id, direction),
              )
            }
          >
            <Icon className="size-4" aria-hidden />
          </Button>
        ))}
        <Button asChild variant="ghost" size="icon" className="size-8">
          <Link href={editHref} aria-label={`Sửa: ${exercise.title}`}>
            <Pencil className="size-4" aria-hidden />
          </Link>
        </Button>
        <ConfirmButton
          variant="ghost"
          size="icon"
          className="size-8 text-destructive"
          aria-label={`Xóa: ${exercise.title}`}
          title="Xóa bài khỏi chặng?"
          description={`"${exercise.title}" cùng câu hỏi và test chấm sẽ bị xóa.`}
          confirmLabel="Xóa bài"
          danger
          action={() => deleteContestExerciseAction(stageId, exercise.id)}
        >
          <Trash2 className="size-4" aria-hidden />
        </ConfirmButton>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
