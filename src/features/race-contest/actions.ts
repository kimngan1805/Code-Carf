"use server";

import { revalidatePath } from "next/cache";
import { AppError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import * as service from "./service";

type Result = { error: string | null; message?: string };

async function run(
  task: () => Promise<void>,
  message: string,
): Promise<Result> {
  try {
    await task();
    revalidatePath("/contests", "layout");
    return { error: null, message };
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    logger.error("race_contest.action_failed", {
      message: error instanceof Error ? error.message : String(error),
    });
    return { error: "Chưa thực hiện được. Vui lòng thử lại." };
  }
}

export const registerRaceAction = async (
  slug: string,
  input: { size: number; name: string },
) => run(() => service.register(slug, input ?? {}), "Đã đăng ký.");

export const inviteRaceAction = async (slug: string, email: string) =>
  run(() => service.invite(slug, email), "Đã gửi lời mời.");

export const cancelRaceInviteAction = async (slug: string, userId: string) =>
  run(() => service.cancelInvite(slug, userId), "Đã hủy lời mời.");

export const replyRaceInviteAction = async (
  slug: string,
  entryId: string,
  accept: boolean,
) =>
  run(
    () => service.reply(slug, entryId, accept === true),
    accept ? "Đã vào đội." : "Đã từ chối.",
  );

export const leaveRaceAction = async (slug: string) =>
  run(() => service.leave(slug), "Đã hủy đăng ký.");

export const launchRaceContestAction = async (slug: string) =>
  run(() => service.launch(slug), "Xuất phát!");
