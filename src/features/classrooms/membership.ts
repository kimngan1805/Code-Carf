import { RoleName } from "@prisma/client";
import { db } from "@/lib/db";

/**
 * Thêm vào lớp mọi học viên của lộ trình chưa từng ở trong lớp. Người đã rời hoặc bị mời ra
 * vẫn còn dòng thành viên nên không bị thêm lại.
 */
export async function syncAutoMembers(classroomId: string, pathId: string) {
  const enrolled = await db.enrollment.findMany({
    where: {
      pathId,
      user: {
        role: { name: RoleName.STUDENT },
        classMemberships: { none: { classroomId } },
      },
    },
    select: { userId: true },
  });
  if (enrolled.length === 0) return 0;
  const { count } = await db.classroomMember.createMany({
    data: enrolled.map(({ userId }) => ({ classroomId, userId })),
    skipDuplicates: true,
  });
  return count;
}

/** Học viên vừa đăng ký lộ trình: vào luôn các lớp tự thêm của lộ trình đó. */
export async function joinAutoClasses(userId: string, pathId: string) {
  const classes = await db.classroom.findMany({
    where: { pathId, autoAdd: true, archivedAt: null },
    select: { id: true },
  });
  if (classes.length === 0) return;
  await db.classroomMember.createMany({
    data: classes.map(({ id }) => ({ classroomId: id, userId })),
    skipDuplicates: true,
  });
}
