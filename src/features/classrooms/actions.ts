"use server";

import { revalidatePath } from "next/cache";
import { AppError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import * as live from "./live";
import * as meeting from "./meeting";
import * as present from "./present/service";
import * as race from "./race/service";
import * as service from "./service";

type Result = { error: string | null; message?: string };

async function run(task: () => Promise<string | void>): Promise<Result> {
  try {
    const message = await task();
    revalidatePath("/gv/classes", "layout");
    revalidatePath("/hv/classes", "layout");
    return { error: null, ...(message ? { message } : {}) };
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    logger.error("classroom.action_failed", {
      message: error instanceof Error ? error.message : String(error),
    });
    return { error: "Chưa thực hiện được. Vui lòng thử lại." };
  }
}

const missingNote = (missing: string[]) =>
  missing.length
    ? ` Không có tài khoản học viên: ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? ` và ${missing.length - 5} email khác` : ""}.`
    : "";

export async function createClassAction(
  input: unknown,
): Promise<Result & { id?: string }> {
  let id: string | undefined;
  const result = await run(async () => {
    const created = await service.createClass(input);
    id = created.id;
    return `Đã mở lớp với ${created.added} học viên.${missingNote(created.missing)}`;
  });
  return { ...result, id };
}

export const updateClassAction = async (id: string, input: unknown) =>
  run(() => service.updateClass(id, input));

export const setClassArchivedAction = async (id: string, archived: boolean) =>
  run(async () => {
    const session = archived ? await service.liveSessionOf(id) : null;
    await service.setClassArchived(id, archived === true);
    if (session) await meeting.closeMeeting(session);
    return archived ? "Đã lưu trữ lớp." : "Đã mở lại lớp.";
  });

export const addStudentsAction = async (id: string, text: string) =>
  run(async () => {
    const { added, missing } = await service.addStudents(id, text);
    return `Đã thêm ${added} học viên.${missingNote(missing)}`;
  });

export const removeStudentAction = async (id: string, userId: string) =>
  run(async () => {
    await service.removeStudent(id, userId);
    await meeting.dropFromMeeting(id, userId);
    return "Đã mời học viên ra khỏi lớp.";
  });

export async function joinClassAction(
  code: string,
): Promise<Result & { id?: string }> {
  let id: string | undefined;
  const result = await run(async () => {
    id = (await service.joinByCode(code)).id;
  });
  return { ...result, id };
}

export const leaveClassAction = async (id: string) =>
  run(() => service.leaveClass(id));

export const createPostAction = async (id: string, body: string) =>
  run(async () => {
    await service.createPost(id, { body });
    return "Đã đăng.";
  });

export const setPostPinnedAction = async (postId: string, pinned: boolean) =>
  run(() => service.setPostPinned(postId, pinned === true));

export const deletePostAction = async (postId: string) =>
  run(() => service.deletePost(postId));

export const startSessionAction = async (id: string, input: unknown) =>
  run(() => live.startSession(id, input));

export const endSessionAction = async (id: string) =>
  run(() => live.endSession(id));

export const openPollAction = async (id: string, input: unknown) =>
  run(() => live.openPoll(id, input));

export const closePollAction = async (id: string) =>
  run(() => live.closePoll(id));

export const votePollAction = async (pollId: string, option: number) =>
  run(() => live.votePoll(pollId, option));

export const raiseHandAction = async (id: string, up: boolean) =>
  run(() => live.raiseHand(id, up === true));

export const lowerHandAction = async (id: string, userId: string) =>
  run(() => live.lowerHand(id, userId));

export const muteParticipantAction = async (id: string, userId: string) =>
  run(() => meeting.muteParticipant(id, userId));

export const setPresenterAction = async (
  id: string,
  userId: string,
  allowed: boolean,
) => run(() => meeting.setPresenter(id, userId, allowed === true));

export const startRaceAction = async (
  id: string,
  input: { setId: string; minutes: number; teamSize: number; bots: boolean },
) => run(() => race.startRace(id, input ?? {}));

export const launchRaceAction = async (id: string) =>
  run(() => race.launchRace(id));

export const stopRaceAction = async (id: string) =>
  run(() => race.stopRace(id));

/** Chuyển slide gọi liên tục nên không làm mới cả trang lớp. */
const quiet = async (task: () => Promise<void>): Promise<Result> => {
  try {
    await task();
    return { error: null };
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    logger.error("classroom.present_failed", {
      message: error instanceof Error ? error.message : String(error),
    });
    return { error: "Chưa chiếu được. Vui lòng thử lại." };
  }
};

export const presentLessonAction = async (
  id: string,
  roomId: string,
  step: number,
) => quiet(() => present.presentLesson(id, roomId, step));

export const stopPresentingAction = async (id: string) =>
  quiet(() => present.stopPresenting(id));
