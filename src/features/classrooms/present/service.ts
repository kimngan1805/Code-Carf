import { RoleName } from "@prisma/client";
import { requireRole } from "@/features/auth/service";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { bad, joinedClass, ownClass, requireTeacher } from "../service";
import { buildSlides } from "./slides";

const liveWhere = (classroomId: string) => ({ classroomId, endedAt: null });

/** Các bài đã công bố của lộ trình, để giảng viên chọn bài chiếu. */
export async function listPresentable(pathId: string) {
  return db.room.findMany({
    where: { pathId, published: true },
    orderBy: { position: "asc" },
    select: { id: true, title: true, position: true },
  });
}
export type PresentableLesson = Awaited<
  ReturnType<typeof listPresentable>
>[number];

async function loadSlides(roomId: string) {
  const room = await db.room.findUnique({
    where: { id: roomId },
    select: {
      id: true,
      title: true,
      description: true,
      content: true,
      attachments: {
        orderBy: { position: "asc" },
        select: { id: true, fileName: true, contentType: true },
      },
      exercises: {
        orderBy: { position: "asc" },
        select: {
          title: true,
          prompt: true,
          // Không lấy đáp án và lời giải thích.
          quizQuestions: {
            orderBy: { position: "asc" },
            select: { prompt: true, options: true },
          },
        },
      },
    },
  });
  return room ? { room, slides: buildSlides(room) } : null;
}

/** Chiếu một bài của lộ trình (hoặc chuyển slide của bài đang chiếu). */
export async function presentLesson(
  classroomId: string,
  roomId: unknown,
  step: unknown,
) {
  const user = await requireTeacher();
  const classroom = await ownClass(user, classroomId);
  const room =
    typeof roomId === "string"
      ? await db.room.findFirst({
          where: { id: roomId, pathId: classroom.pathId, published: true },
          select: { id: true },
        })
      : null;
  if (!room) throw bad("Bài học không thuộc lộ trình của lớp.");
  const lesson = await loadSlides(room.id);
  const last = (lesson?.slides.length ?? 1) - 1;
  const at =
    typeof step === "number" && Number.isInteger(step)
      ? Math.min(Math.max(0, step), last)
      : 0;
  const { count } = await db.classSession.updateMany({
    where: liveWhere(classroom.id),
    data: { presentRoomId: room.id, presentStep: at },
  });
  if (count === 0)
    throw new AppError(409, "CLASS_NOT_LIVE", "Buổi học đã kết thúc.");
}

export async function stopPresenting(classroomId: string) {
  const user = await requireTeacher();
  const classroom = await ownClass(user, classroomId);
  await db.classSession.updateMany({
    where: liveWhere(classroom.id),
    data: { presentRoomId: null, presentStep: 0 },
  });
}

/** Nội dung bài đang chiếu. Thành viên lớp xem được kể cả khi bài chưa mở khóa với mình. */
export async function getPresentation(classroomId: string) {
  const user = await requireRole([
    RoleName.STUDENT,
    RoleName.TEACHER,
    RoleName.ADMIN,
  ]);
  const classroom =
    user.role.name === RoleName.STUDENT
      ? await joinedClass(user.id, classroomId)
      : await ownClass(user, classroomId);
  const session = await db.classSession.findFirst({
    where: liveWhere(classroom.id),
    select: { presentRoomId: true },
  });
  if (!session?.presentRoomId) return null;
  const lesson = await loadSlides(session.presentRoomId);
  return lesson
    ? {
        roomId: lesson.room.id,
        title: lesson.room.title,
        slides: lesson.slides,
      }
    : null;
}
export type Presentation = NonNullable<
  Awaited<ReturnType<typeof getPresentation>>
>;
