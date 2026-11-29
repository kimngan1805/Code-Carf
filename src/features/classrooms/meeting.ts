import { RoleName } from "@prisma/client";
import {
  AccessToken,
  RoomServiceClient,
  TrackSource,
} from "livekit-server-sdk";
import { requireRole } from "@/features/auth/service";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { meetingGrant, meetingRoom, studentSources } from "./meeting-rules";
import { joinedClass, ownClass, requireTeacher } from "./service";

/** Phòng họp chạy trên máy chủ LiveKit; chưa cấu hình thì buổi học vẫn dùng được, chỉ không có video. */
function config() {
  const { LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET } = process.env;
  return LIVEKIT_URL && LIVEKIT_API_KEY && LIVEKIT_API_SECRET
    ? { url: LIVEKIT_URL, key: LIVEKIT_API_KEY, secret: LIVEKIT_API_SECRET }
    : null;
}

const liveSessionId = async (classroomId: string) => {
  const session = await db.classSession.findFirst({
    where: { classroomId, endedAt: null },
    select: { id: true },
  });
  if (!session)
    throw new AppError(409, "CLASS_NOT_LIVE", "Buổi học đã kết thúc.");
  return session.id;
};

/** Vé vào phòng họp của buổi học đang diễn ra; chỉ thành viên lớp và giảng viên lấy được. */
export async function getMeetingTicket(classroomId: string) {
  const user = await requireRole([
    RoleName.STUDENT,
    RoleName.TEACHER,
    RoleName.ADMIN,
  ]);
  const teacher = user.role.name !== RoleName.STUDENT;
  const classroom = teacher
    ? await ownClass(user, classroomId)
    : await joinedClass(user.id, classroomId);
  const room = meetingRoom(await liveSessionId(classroom.id));
  const server = config();
  if (!server) return { enabled: false as const };
  const token = new AccessToken(server.key, server.secret, {
    identity: user.id,
    name: user.name,
    ttl: "4h",
    metadata: JSON.stringify({ teacher }),
  });
  token.addGrant(meetingGrant(room, teacher));
  return {
    enabled: true as const,
    url: server.url,
    token: await token.toJwt(),
    teacher,
  };
}

const api = (server: NonNullable<ReturnType<typeof config>>) =>
  new RoomServiceClient(
    server.url.replace(/^ws/, "http"),
    server.key,
    server.secret,
  );

/** Dọn phòng họp khi buổi học kết thúc; lỗi máy chủ họp không chặn việc kết thúc buổi học. */
export async function closeMeeting(sessionId: string) {
  const server = config();
  if (!server) return;
  try {
    await api(server).deleteRoom(meetingRoom(sessionId));
  } catch (error) {
    logger.error("classroom.meeting_close_failed", {
      sessionId,
      message: error instanceof Error ? error.message : String(error),
    });
  }
}

/** Mời một người ra khỏi phòng họp của các buổi đang diễn ra. */
export async function dropFromMeeting(classroomId: string, userId: string) {
  const server = config();
  if (!server) return;
  const session = await db.classSession.findFirst({
    where: { classroomId, endedAt: null },
    select: { id: true },
  });
  if (!session) return;
  try {
    await api(server).removeParticipant(meetingRoom(session.id), userId);
  } catch {
    // Người đó không ở trong phòng họp.
  }
}

async function teacherRoom(classroomId: string) {
  const user = await requireTeacher();
  const classroom = await ownClass(user, classroomId);
  const server = config();
  if (!server)
    throw new AppError(400, "MEETING_OFF", "Phòng họp chưa được bật.");
  return {
    client: api(server),
    room: meetingRoom(await liveSessionId(classroom.id)),
  };
}

const GONE = () =>
  new AppError(404, "NOT_IN_MEETING", "Học viên không còn trong phòng họp.");

export async function muteParticipant(classroomId: string, userId: string) {
  const { client, room } = await teacherRoom(classroomId);
  const person = await client.getParticipant(room, userId).catch(() => null);
  if (!person) throw GONE();
  for (const track of person.tracks)
    if (track.source === TrackSource.MICROPHONE && !track.muted)
      await client.mutePublishedTrack(room, userId, track.sid, true);
}

/** Cho phép hoặc thu lại quyền chia sẻ màn hình của một học viên. */
export async function setPresenter(
  classroomId: string,
  userId: string,
  allowed: boolean,
) {
  const { client, room } = await teacherRoom(classroomId);
  const person = await client.getParticipant(room, userId).catch(() => null);
  if (!person) throw GONE();
  await client.updateParticipant(room, userId, {
    permission: {
      canSubscribe: true,
      canPublish: true,
      canPublishData: true,
      canPublishSources: studentSources(allowed),
    },
  });
  if (!allowed)
    for (const track of person.tracks)
      if (
        track.source === TrackSource.SCREEN_SHARE ||
        track.source === TrackSource.SCREEN_SHARE_AUDIO
      )
        await client
          .mutePublishedTrack(room, userId, track.sid, true)
          .catch(() => undefined);
}
