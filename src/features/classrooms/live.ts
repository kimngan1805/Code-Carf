import { Prisma, RoleName } from "@prisma/client";
import { requireRole } from "@/features/auth/service";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { isPresent, tally } from "./rules";
import { closeMeeting } from "./meeting";
import { stopRacesOf } from "./race/service";
import { pollSchema, sessionSchema } from "./schema";
import {
  bad,
  joinedClass,
  notifyMembers,
  ownClass,
  requireStudent,
  requireTeacher,
} from "./service";

const isDuplicate = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === "P2002";

const NOT_LIVE = () =>
  new AppError(409, "CLASS_NOT_LIVE", "Buổi học đã kết thúc.");

const liveSession = (classroomId: string) =>
  db.classSession.findFirst({
    where: { classroomId, endedAt: null },
    select: {
      id: true,
      title: true,
      startedAt: true,
      presentRoomId: true,
      presentStep: true,
    },
  });

export async function startSession(classroomId: string, input: unknown) {
  const user = await requireTeacher();
  const classroom = await ownClass(user, classroomId);
  if (classroom.archivedAt) throw bad("Lớp đã lưu trữ.");
  const parsed = sessionSchema.safeParse(input);
  if (!parsed.success)
    throw bad(parsed.error.issues[0]?.message ?? "Buổi học không hợp lệ.");
  try {
    const session = await db.classSession.create({
      data: {
        classroomId: classroom.id,
        title: parsed.data.title,
      },
    });
    await notifyMembers(
      classroom.id,
      `${classroom.name}: buổi học đang diễn ra`,
      `${parsed.data.title}. Vào lớp để tham gia.`,
      `class-live:${session.id}`,
    );
  } catch (error) {
    if (isDuplicate(error)) throw bad("Lớp đang có một buổi học diễn ra.");
    throw error;
  }
}

export async function endSession(classroomId: string) {
  const user = await requireTeacher();
  const classroom = await ownClass(user, classroomId);
  const session = await liveSession(classroom.id);
  await stopRacesOf(classroom.id);
  const now = new Date();
  await db.$transaction([
    db.classPoll.updateMany({
      where: {
        closedAt: null,
        session: { classroomId: classroom.id, endedAt: null },
      },
      data: { closedAt: now },
    }),
    db.classSession.updateMany({
      where: { classroomId: classroom.id, endedAt: null },
      data: { endedAt: now },
    }),
  ]);
  if (session) await closeMeeting(session.id);
}

export async function openPoll(classroomId: string, input: unknown) {
  const user = await requireTeacher();
  const classroom = await ownClass(user, classroomId);
  const session = await liveSession(classroom.id);
  if (!session) throw NOT_LIVE();
  const parsed = pollSchema.safeParse(input);
  if (!parsed.success)
    throw bad(parsed.error.issues[0]?.message ?? "Câu hỏi không hợp lệ.");
  try {
    await db.classPoll.create({
      data: { sessionId: session.id, ...parsed.data },
    });
  } catch (error) {
    if (isDuplicate(error))
      throw bad("Hãy đóng câu hỏi đang mở trước khi hỏi câu mới.");
    throw error;
  }
}

export async function closePoll(classroomId: string) {
  const user = await requireTeacher();
  const classroom = await ownClass(user, classroomId);
  await db.classPoll.updateMany({
    where: {
      closedAt: null,
      session: { classroomId: classroom.id, endedAt: null },
    },
    data: { closedAt: new Date() },
  });
}

/** Học viên trả lời, đổi ý được đến khi giảng viên đóng câu hỏi. */
export async function votePoll(pollId: string, option: unknown) {
  const user = await requireStudent();
  const poll = await db.classPoll.findUnique({
    where: { id: pollId },
    include: { session: { select: { classroomId: true, endedAt: true } } },
  });
  if (!poll) throw NOT_LIVE();
  await joinedClass(user.id, poll.session.classroomId);
  if (
    typeof option !== "number" ||
    !Number.isInteger(option) ||
    option < 0 ||
    option >= poll.options.length
  )
    throw bad("Lựa chọn không hợp lệ.");
  // Khóa câu hỏi để phiếu không lọt vào sau khi giảng viên đã đóng.
  await db.$transaction(async (tx) => {
    const [row] = await tx.$queryRaw<{ closedAt: Date | null }[]>`
      SELECT "closedAt" FROM "ClassPoll" WHERE "id" = ${pollId} FOR UPDATE`;
    if (!row || row.closedAt || poll.session.endedAt)
      throw bad("Câu hỏi đã đóng.");
    await tx.classPollVote.upsert({
      where: { pollId_userId: { pollId, userId: user.id } },
      create: { pollId, userId: user.id, option },
      update: { option },
    });
  });
}

export async function raiseHand(classroomId: string, up: boolean) {
  const user = await requireStudent();
  await joinedClass(user.id, classroomId);
  const session = await liveSession(classroomId);
  if (!session) throw NOT_LIVE();
  await db.classAttendance.updateMany({
    where: { sessionId: session.id, userId: user.id },
    data: { handRaisedAt: up ? new Date() : null },
  });
}

export async function lowerHand(classroomId: string, userId: string) {
  const user = await requireTeacher();
  const classroom = await ownClass(user, classroomId);
  await db.classAttendance.updateMany({
    where: {
      userId,
      session: { classroomId: classroom.id, endedAt: null },
    },
    data: { handRaisedAt: null },
  });
}

/**
 * Trạng thái phòng học, trang tự hỏi lại vài giây một lần. Học viên hỏi là được ghi nhận đang trong phòng.
 * Học viên không thấy kết quả và đáp án khi câu hỏi còn mở.
 */
export async function getLiveState(classroomId: string) {
  const user = await requireRole([
    RoleName.STUDENT,
    RoleName.TEACHER,
    RoleName.ADMIN,
  ]);
  const student = user.role.name === RoleName.STUDENT;
  const classroom = student
    ? await joinedClass(user.id, classroomId)
    : await ownClass(user, classroomId);
  const session = await liveSession(classroom.id);
  if (!session) return null;
  const now = new Date();
  if (student)
    await db.classAttendance.upsert({
      where: { sessionId_userId: { sessionId: session.id, userId: user.id } },
      create: { sessionId: session.id, userId: user.id },
      update: { lastSeenAt: now },
    });
  const [attendances, poll, memberCount, race] = await Promise.all([
    db.classAttendance.findMany({
      where: { sessionId: session.id },
      orderBy: { joinedAt: "asc" },
      select: {
        lastSeenAt: true,
        handRaisedAt: true,
        user: { select: { id: true, name: true } },
      },
    }),
    db.classPoll.findFirst({
      where: { sessionId: session.id },
      orderBy: { openedAt: "desc" },
      include: { votes: { select: { userId: true, option: true } } },
    }),
    db.classroomMember.count({
      where: { classroomId: classroom.id, removedAt: null },
    }),
    db.classRace.findFirst({
      where: { sessionId: session.id },
      orderBy: { createdAt: "desc" },
      select: { id: true, startsAt: true, endedAt: true },
    }),
  ]);
  const people = attendances.map((item) => ({
    id: item.user.id,
    name: item.user.name,
    present: isPresent(item.lastSeenAt, +now),
    handRaised: !!item.handRaisedAt,
  }));
  const reveal = poll && (!student || poll.closedAt);
  return {
    session: {
      id: session.id,
      title: session.title,
      startedAt: session.startedAt.toISOString(),
    },
    /** Bài đang trình chiếu cho cả lớp. */
    present: session.presentRoomId
      ? { roomId: session.presentRoomId, step: session.presentStep }
      : null,
    people,
    memberCount,
    myHand: people.find((item) => item.id === user.id)?.handRaised ?? false,
    // Phòng chờ bị hủy trước khi xuất phát thì coi như không có cuộc đua.
    race:
      race && (race.startsAt || !race.endedAt)
        ? { id: race.id, ended: !!race.endedAt }
        : null,
    poll: poll
      ? {
          id: poll.id,
          question: poll.question,
          options: poll.options,
          closed: !!poll.closedAt,
          voted: poll.votes.length,
          mine:
            poll.votes.find((vote) => vote.userId === user.id)?.option ?? null,
          counts: reveal ? tally(poll.options, poll.votes) : null,
          answer: reveal ? poll.answer : null,
        }
      : null,
  };
}
export type LiveState = NonNullable<Awaited<ReturnType<typeof getLiveState>>>;
