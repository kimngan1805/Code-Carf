"use server";

import { revalidatePath } from "next/cache";
import { AppError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import * as manage from "./contest-manage";

type Result = { error: string | null; message?: string };

async function run(task: () => Promise<string | void>): Promise<Result> {
  try {
    const message = await task();
    revalidatePath("/admin/contests", "layout");
    revalidatePath("/contests", "layout");
    revalidatePath("/thi-dau", "layout");
    return { error: null, ...(message ? { message } : {}) };
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    logger.error("admin.contest_action_failed", {
      message: error instanceof Error ? error.message : String(error),
    });
    return { error: "Chưa thực hiện được. Vui lòng thử lại." };
  }
}

export const updateContestInfoAction = async (input: unknown) =>
  run(() => manage.updateContestInfo(input));

export const setContestPublishedAction = async (
  contestId: string,
  published: boolean,
) =>
  run(async () => {
    await manage.setContestPublished(contestId, published);
    return published
      ? "Đã xuất bản. Học viên thấy và đăng ký được cuộc thi."
      : "Đã đưa cuộc thi về bản nháp.";
  });

export const updateContestStageAction = async (input: unknown) =>
  run(() => manage.updateContestStage(input));

export const quickScheduleAction = async (input: unknown) =>
  run(() => manage.applyQuickSchedule(input));

export const openStageAction = async (stageId: string) =>
  run(async () => {
    await manage.openStageNow(stageId);
    return "Đã mở chặng.";
  });

export const extendStageAction = async (stageId: string, minutes: number) =>
  run(async () => {
    await manage.extendStage(stageId, minutes);
    return `Đã gia hạn thêm ${minutes} phút.`;
  });

export const closeStageAction = async (stageId: string) =>
  run(async () => {
    const { finalized } = await manage.closeStageNow(stageId);
    return finalized
      ? "Đã đóng và chốt kết quả chặng."
      : "Đã đóng chặng. Kết quả được chốt ngay khi chấm xong bài còn lại.";
  });

export async function saveContestExerciseAction(body: unknown) {
  let data: { id: string } | null = null;
  const result = await run(async () => {
    data = await manage.saveContestExercise(body);
  });
  return { ...result, data };
}

export const moveContestExerciseAction = async (
  stageId: string,
  exerciseId: string,
  direction: "up" | "down",
) => run(() => manage.moveContestExercise(stageId, exerciseId, direction));

export const deleteContestExerciseAction = async (
  stageId: string,
  exerciseId: string,
) => run(() => manage.deleteContestExercise(stageId, exerciseId));

export const addParticipantAction = async (contestId: string, email: string) =>
  run(async () => {
    await manage.addParticipant(contestId, email);
    return "Đã thêm thí sinh.";
  });

export const removeParticipantAction = async (
  contestId: string,
  userId: string,
) => run(() => manage.removeParticipant(contestId, userId));

export const setDisqualifiedAction = async (
  contestId: string,
  userId: string,
  reason: string | null,
) => run(() => manage.setDisqualified(contestId, userId, reason));

export const announceAction = async (contestId: string, message: string) =>
  run(async () => {
    const { sent } = await manage.announce(contestId, message);
    return `Đã gửi tới ${sent} thí sinh.`;
  });
