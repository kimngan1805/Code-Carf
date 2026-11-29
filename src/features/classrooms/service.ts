import { Prisma, RoleName } from "@prisma/client";
import { requireRole } from "@/features/auth/service";
import { createNotifications } from "@/features/notifications/repository";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { syncAutoMembers } from "./membership";
import { createCode, memberState, normalizeCode, parseEmails } from "./rules";
import { createClassSchema, postSchema, updateClassSchema } from "./schema";

export const bad = (message: string) =>
  new AppError(400, "INVALID_CLASSROOM", message);
const NOT_FOUND = () =>
  new AppError(404, "CLASSROOM_NOT_FOUND", "Không tìm thấy lớp học.");

export const requireTeacher = () =>
  requireRole([RoleName.TEACHER, RoleName.ADMIN]);
export const requireStudent = () => requireRole([RoleName.STUDENT]);
type Account = Awaited<ReturnType<typeof requireRole>>;

/** Lớp của giảng viên đang đăng nhập (admin xem được mọi lớp). */
export async function ownClass(user: Account, id: string) {
  const item = await db.classroom.findFirst({
    where: {
      id,
      ...(user.role.name === RoleName.ADMIN ? {} : { ownerId: user.id }),
    },
    include: {
      path: {
        select: {
          id: true,
          slug: true,
          title: true,
          coverTheme: true,
          published: true,
          deletedAt: true,
          sequentialUnlock: true,
        },
      },
      owner: { select: { name: true } },
    },
  });
  if (!item) throw NOT_FOUND();
  return item;
}

/** Lớp mà học viên đang là thành viên. */
export async function joinedClass(userId: string, id: string) {
  const item = await db.classroom.findFirst({
    where: {
      id,
      archivedAt: null,
      members: { some: { userId, removedAt: null } },
    },
    include: {
      path: {
        select: {
          id: true,
          slug: true,
          title: true,
          coverTheme: true,
          published: true,
          deletedAt: true,
          sequentialUnlock: true,
        },
      },
      owner: { select: { name: true } },
    },
  });
  if (!item) throw NOT_FOUND();
  return item;
}

const activeMembers = { where: { removedAt: null } };

/** Báo cho thành viên lớp; lỗi gửi thông báo không làm hỏng thao tác chính. */
export async function notifyMembers(
  classroomId: string,
  title: string,
  body: string,
  dedupeKey: string | null,
  userIds?: string[],
) {
  try {
    const members =
      userIds ??
      (
        await db.classroomMember.findMany({
          where: { classroomId, removedAt: null },
          select: { userId: true },
        })
      ).map((item) => item.userId);
    await createNotifications(
      members.map((userId) => ({
        userId,
        type: "CLASSROOM" as const,
        title,
        body: body.slice(0, 200),
        href: `/hv/classes/${classroomId}`,
        dedupeKey,
      })),
    );
  } catch (error) {
    logger.error("classroom.notify_failed", {
      classroomId,
      message: error instanceof Error ? error.message : String(error),
    });
  }
}

// ---------------------------------------------------------------- giảng viên

export async function listOwnClasses() {
  const user = await requireTeacher();
  const classes = await db.classroom.findMany({
    where: { ownerId: user.id },
    orderBy: [
      { archivedAt: { sort: "asc", nulls: "first" } },
      { createdAt: "desc" },
    ],
    include: {
      path: { select: { title: true, coverTheme: true } },
      _count: { select: { members: activeMembers } },
      sessions: { where: { endedAt: null }, select: { id: true }, take: 1 },
    },
  });
  return classes.map(({ _count, sessions, ...item }) => ({
    ...item,
    memberCount: _count.members,
    live: sessions.length > 0,
  }));
}

/** Lộ trình đã xuất bản của giảng viên, kèm học viên đang học để xem trước ai sẽ vào lớp. */
export async function listClassPaths() {
  const user = await requireTeacher();
  const paths = await db.path.findMany({
    where: { creatorId: user.id, published: true, deletedAt: null },
    orderBy: { title: "asc" },
    select: {
      id: true,
      title: true,
      coverTheme: true,
      _count: { select: { rooms: { where: { published: true } } } },
      enrollments: {
        where: { user: { role: { name: RoleName.STUDENT } } },
        orderBy: { user: { name: "asc" } },
        select: { user: { select: { id: true, name: true, email: true } } },
      },
    },
  });
  return paths.map(({ _count, enrollments, ...path }) => ({
    ...path,
    rooms: _count.rooms,
    students: enrollments.map((item) => item.user),
  }));
}

/** Thêm học viên theo email: vào lớp và được ghi danh lộ trình. Trả về email không dùng được. */
async function addByEmails(
  classroom: { id: string; pathId: string; name: string },
  text: string,
) {
  const { emails, invalid } = parseEmails(text);
  if (emails.length > 300) throw bad("Mỗi lần thêm tối đa 300 email.");
  const found = await db.user.findMany({
    where: {
      email: { in: emails, mode: "insensitive" },
      role: { name: RoleName.STUDENT },
    },
    select: { id: true, email: true },
  });
  const known = new Set(found.map((item) => item.email.toLowerCase()));
  const missing = [...invalid, ...emails.filter((email) => !known.has(email))];
  const added = await addMembers(
    classroom,
    found.map((item) => item.id),
  );
  return { added, missing };
}

async function addMembers(
  classroom: { id: string; pathId: string; name: string },
  userIds: string[],
) {
  if (userIds.length === 0) return 0;
  const already = new Set(
    (
      await db.classroomMember.findMany({
        where: {
          classroomId: classroom.id,
          userId: { in: userIds },
          removedAt: null,
        },
        select: { userId: true },
      })
    ).map((item) => item.userId),
  );
  const fresh = userIds.filter((id) => !already.has(id));
  if (fresh.length === 0) return 0;
  await db.$transaction([
    db.classroomMember.createMany({
      data: fresh.map((userId) => ({ classroomId: classroom.id, userId })),
      skipDuplicates: true,
    }),
    db.classroomMember.updateMany({
      where: { classroomId: classroom.id, userId: { in: fresh } },
      data: { removedAt: null },
    }),
    db.enrollment.createMany({
      data: fresh.map((userId) => ({ userId, pathId: classroom.pathId })),
      skipDuplicates: true,
    }),
  ]);
  await notifyMembers(
    classroom.id,
    `Bạn đã vào lớp ${classroom.name}`,
    "Mở lớp để xem lộ trình và bảng tin.",
    `class-added:${classroom.id}`,
    fresh,
  );
  return fresh.length;
}

export async function createClass(input: unknown) {
  const user = await requireTeacher();
  const parsed = createClassSchema.safeParse(input);
  if (!parsed.success)
    throw bad(parsed.error.issues[0]?.message ?? "Thông tin lớp không hợp lệ.");
  const { emails, ...data } = parsed.data;
  const path = await db.path.findFirst({
    where: {
      id: data.pathId,
      creatorId: user.id,
      published: true,
      deletedAt: null,
    },
    select: { id: true },
  });
  if (!path) throw bad("Hãy chọn một lộ trình đã xuất bản của bạn.");
  let classroom;
  for (let attempt = 0; !classroom; attempt++)
    try {
      classroom = await db.classroom.create({
        data: { ...data, ownerId: user.id, code: createCode() },
      });
    } catch (error) {
      // Mã trùng (rất hiếm) thì sinh mã khác.
      if (
        attempt >= 5 ||
        !(error instanceof Prisma.PrismaClientKnownRequestError) ||
        error.code !== "P2002"
      )
        throw error;
    }
  const auto = data.autoAdd
    ? await syncAutoMembers(classroom.id, classroom.pathId)
    : 0;
  if (auto)
    await notifyMembers(
      classroom.id,
      `Bạn đã vào lớp ${classroom.name}`,
      "Lớp vừa được mở trên lộ trình bạn đang học.",
      `class-added:${classroom.id}`,
    );
  const typed = await addByEmails(classroom, emails);
  return {
    id: classroom.id,
    added: auto + typed.added,
    missing: typed.missing,
  };
}

export async function updateClass(id: string, input: unknown) {
  const user = await requireTeacher();
  const classroom = await ownClass(user, id);
  const parsed = updateClassSchema.safeParse(input);
  if (!parsed.success)
    throw bad(parsed.error.issues[0]?.message ?? "Thông tin lớp không hợp lệ.");
  await db.classroom.update({ where: { id: classroom.id }, data: parsed.data });
}

export async function setClassArchived(id: string, archived: boolean) {
  const user = await requireTeacher();
  const classroom = await ownClass(user, id);
  await db.$transaction([
    db.classroom.update({
      where: { id: classroom.id },
      data: { archivedAt: archived ? new Date() : null },
    }),
    // Lớp đóng thì không để buổi học treo.
    db.classSession.updateMany({
      where: { classroomId: classroom.id, endedAt: null },
      data: { endedAt: new Date() },
    }),
  ]);
}

export async function liveSessionOf(id: string) {
  const classroom = await ownClass(await requireTeacher(), id);
  const session = await db.classSession.findFirst({
    where: { classroomId: classroom.id, endedAt: null },
    select: { id: true },
  });
  return session?.id ?? null;
}

export async function addStudents(id: string, text: string) {
  const user = await requireTeacher();
  const classroom = await ownClass(user, id);
  if (classroom.archivedAt) throw bad("Lớp đã lưu trữ.");
  const result = await addByEmails(classroom, String(text).slice(0, 20_000));
  if (result.added === 0 && result.missing.length === 0)
    throw bad("Những học viên này đã ở trong lớp.");
  return result;
}

export async function removeStudent(id: string, userId: string) {
  const user = await requireTeacher();
  const classroom = await ownClass(user, id);
  await db.classroomMember.updateMany({
    where: { classroomId: classroom.id, userId, removedAt: null },
    data: { removedAt: new Date() },
  });
}

/** Tiến độ từng thành viên trên lộ trình của lớp, XP tuần tính riêng lộ trình này. */
async function classProgress(classroomId: string, pathId: string) {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [rooms, members, weekly] = await Promise.all([
    db.room.findMany({
      where: { pathId, published: true },
      orderBy: { position: "asc" },
      select: { id: true, title: true, position: true },
    }),
    db.classroomMember.findMany({
      where: { classroomId, removedAt: null },
      orderBy: { user: { name: "asc" } },
      select: {
        joinedAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            currentStreak: true,
            roomProgress: {
              where: { room: { pathId, published: true } },
              select: { roomId: true },
            },
          },
        },
      },
    }),
    db.xpEvent.groupBy({
      by: ["userId"],
      where: {
        pathId,
        createdAt: { gte: weekAgo },
        user: { classMemberships: { some: { classroomId, removedAt: null } } },
      },
      _sum: { amount: true },
    }),
  ]);
  const xp = new Map(weekly.map((row) => [row.userId, row._sum.amount ?? 0]));
  const rows = members.map(({ joinedAt, user }) => {
    const completed = user.roomProgress.length;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      joinedAt,
      streak: user.currentStreak,
      completed,
      done: user.roomProgress.map((p) => p.roomId),
      percent: rooms.length ? Math.round((completed / rooms.length) * 100) : 0,
      weeklyXp: xp.get(user.id) ?? 0,
      state: memberState(completed, rooms.length),
    };
  });
  return { rooms, members: rows };
}

async function listPosts(classroomId: string) {
  return db.classroomPost.findMany({
    where: { classroomId },
    orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
    take: 50,
    select: {
      id: true,
      body: true,
      pinned: true,
      createdAt: true,
      author: { select: { id: true, name: true } },
    },
  });
}

async function listSessions(classroomId: string) {
  const sessions = await db.classSession.findMany({
    where: { classroomId },
    orderBy: { startedAt: "desc" },
    take: 20,
    select: {
      id: true,
      title: true,
      startedAt: true,
      endedAt: true,
      _count: { select: { attendances: true, polls: true } },
    },
  });
  return sessions.map(({ _count, ...item }) => ({
    ...item,
    attended: _count.attendances,
    polls: _count.polls,
  }));
}

export async function getOwnClass(id: string) {
  const user = await requireTeacher();
  const classroom = await ownClass(user, id);
  if (classroom.autoAdd && !classroom.archivedAt)
    await syncAutoMembers(classroom.id, classroom.pathId);
  const [progress, posts, sessions] = await Promise.all([
    classProgress(classroom.id, classroom.pathId),
    listPosts(classroom.id),
    listSessions(classroom.id),
  ]);
  return { viewerId: user.id, classroom, ...progress, posts, sessions };
}
export type OwnClass = Awaited<ReturnType<typeof getOwnClass>>;

// ------------------------------------------------------------------ học viên

export async function listJoinedClasses() {
  const user = await requireStudent();
  const classes = await db.classroom.findMany({
    where: {
      archivedAt: null,
      members: { some: { userId: user.id, removedAt: null } },
    },
    orderBy: { createdAt: "desc" },
    include: {
      owner: { select: { name: true } },
      path: {
        select: {
          title: true,
          coverTheme: true,
          _count: { select: { rooms: { where: { published: true } } } },
          rooms: {
            where: { published: true, progress: { some: { userId: user.id } } },
            select: { id: true },
          },
        },
      },
      _count: { select: { members: activeMembers } },
      sessions: { where: { endedAt: null }, select: { id: true }, take: 1 },
    },
  });
  return classes.map((item) => ({
    id: item.id,
    name: item.name,
    teacher: item.owner.name,
    path: item.path.title,
    coverTheme: item.path.coverTheme,
    memberCount: item._count.members,
    completed: item.path.rooms.length,
    total: item.path._count.rooms,
    live: item.sessions.length > 0,
  }));
}

export async function joinByCode(value: unknown) {
  const user = await requireStudent();
  const code = normalizeCode(value);
  const classroom = code
    ? await db.classroom.findFirst({
        where: {
          code,
          archivedAt: null,
          path: { published: true, deletedAt: null },
        },
        include: {
          members: { where: { userId: user.id }, select: { removedAt: true } },
        },
      })
    : null;
  if (!classroom)
    throw new AppError(
      404,
      "CLASS_CODE_NOT_FOUND",
      "Không có lớp nào dùng mã này.",
    );
  if (classroom.members[0] && !classroom.members[0].removedAt)
    return { id: classroom.id, already: true };
  if (!classroom.joinOpen)
    throw bad("Lớp đang khóa mã. Hãy nhờ giảng viên thêm bạn vào.");
  await db.$transaction([
    db.classroomMember.upsert({
      where: {
        classroomId_userId: { classroomId: classroom.id, userId: user.id },
      },
      create: { classroomId: classroom.id, userId: user.id },
      update: { removedAt: null, joinedAt: new Date() },
    }),
    db.enrollment.upsert({
      where: { userId_pathId: { userId: user.id, pathId: classroom.pathId } },
      create: { userId: user.id, pathId: classroom.pathId },
      update: {},
    }),
  ]);
  return { id: classroom.id, already: false };
}

export async function leaveClass(id: string) {
  const user = await requireStudent();
  await joinedClass(user.id, id);
  await db.classroomMember.updateMany({
    where: { classroomId: id, userId: user.id },
    data: { removedAt: new Date() },
  });
}

export async function getJoinedClass(id: string) {
  const user = await requireStudent();
  const classroom = await joinedClass(user.id, id);
  const [progress, posts, sessions] = await Promise.all([
    classProgress(classroom.id, classroom.pathId),
    listPosts(classroom.id),
    listSessions(classroom.id),
  ]);
  const me = progress.members.find((item) => item.id === user.id)!;
  return {
    viewerId: user.id,
    teacherId: classroom.ownerId,
    classroom: {
      id: classroom.id,
      name: classroom.name,
      description: classroom.description,
      teacher: classroom.owner.name,
      path: classroom.path,
    },
    rooms: progress.rooms.map((room, index) => ({
      ...room,
      done: me.done.includes(room.id),
      open:
        !classroom.path.sequentialUnlock ||
        index === 0 ||
        me.done.includes(progress.rooms[index - 1].id) ||
        me.done.includes(room.id),
    })),
    me,
    // Bạn cùng lớp chỉ thấy tên và XP tuần, không thấy email hay tiến độ chi tiết.
    ranking: progress.members
      .map(({ id: userId, name, weeklyXp, completed }) => ({
        id: userId,
        name,
        weeklyXp,
        completed,
      }))
      .sort((a, b) => b.weeklyXp - a.weeklyXp || b.completed - a.completed),
    posts,
    sessions,
  };
}
export type JoinedClass = Awaited<ReturnType<typeof getJoinedClass>>;

// ------------------------------------------------------------------ bảng tin

/** Giảng viên đăng thì cả lớp nhận thông báo; học viên cũng đăng hỏi đáp được. */
export async function createPost(id: string, input: unknown) {
  const user = await requireRole([
    RoleName.STUDENT,
    RoleName.TEACHER,
    RoleName.ADMIN,
  ]);
  const student = user.role.name === RoleName.STUDENT;
  const classroom = student
    ? await joinedClass(user.id, id)
    : await ownClass(user, id);
  if (classroom.archivedAt) throw bad("Lớp đã lưu trữ.");
  const parsed = postSchema.safeParse(input);
  if (!parsed.success)
    throw bad(parsed.error.issues[0]?.message ?? "Nội dung không hợp lệ.");
  if (student) {
    const recent = await db.classroomPost.count({
      where: {
        authorId: user.id,
        createdAt: { gt: new Date(Date.now() - 60_000) },
      },
    });
    if (recent >= 5)
      throw new AppError(
        429,
        "TOO_MANY_POSTS",
        "Bạn đăng quá nhanh, hãy chờ một chút.",
      );
  }
  const post = await db.classroomPost.create({
    data: {
      classroomId: classroom.id,
      authorId: user.id,
      body: parsed.data.body,
    },
  });
  if (!student)
    await notifyMembers(
      classroom.id,
      `${classroom.name}: bảng tin mới`,
      parsed.data.body,
      `class-post:${post.id}`,
    );
}

export async function setPostPinned(postId: string, pinned: boolean) {
  const user = await requireTeacher();
  const post = await db.classroomPost.findUnique({ where: { id: postId } });
  if (!post) throw NOT_FOUND();
  await ownClass(user, post.classroomId);
  await db.classroomPost.update({ where: { id: postId }, data: { pinned } });
}

export async function deletePost(postId: string) {
  const user = await requireRole([
    RoleName.STUDENT,
    RoleName.TEACHER,
    RoleName.ADMIN,
  ]);
  const post = await db.classroomPost.findUnique({ where: { id: postId } });
  if (!post) throw NOT_FOUND();
  if (user.role.name === RoleName.STUDENT) {
    await joinedClass(user.id, post.classroomId);
    if (post.authorId !== user.id) throw NOT_FOUND();
  } else await ownClass(user, post.classroomId);
  await db.classroomPost.delete({ where: { id: postId } });
}
