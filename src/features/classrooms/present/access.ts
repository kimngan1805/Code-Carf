import { db } from "@/lib/db";

/** Bài đang được chiếu trong một buổi học mà học viên là thành viên. */
export async function isPresentedTo(userId: string, roomId: string) {
  return (
    (await db.classSession.count({
      where: {
        presentRoomId: roomId,
        endedAt: null,
        classroom: {
          archivedAt: null,
          members: { some: { userId, removedAt: null } },
        },
      },
    })) > 0
  );
}
