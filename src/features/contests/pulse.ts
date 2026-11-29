import { ContestStatus, RoleName } from "@prisma/client";
import { createHash } from "node:crypto";
import { requireRole } from "@/features/auth/service";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { finalizeDueStages } from "./stage-repository";

/**
 * Dấu vết trạng thái cuộc thi đối với người xem. Trang thí sinh và trang điều hành hỏi đều đặn,
 * dấu vết đổi thì mới tải lại, nên ban tổ chức mở hay chốt chặng là mọi người thấy ngay.
 */
export async function getContestPulse(slug: string) {
  const user = await requireRole(Object.values(RoleName));
  const admin = user.role.name === RoleName.ADMIN;
  const contest = await db.contest.findFirst({
    where: {
      slug,
      ...(admin ? {} : { status: { not: ContestStatus.DRAFT } }),
    },
    select: { id: true, status: true, startsAt: true, endsAt: true },
  });
  if (!contest)
    throw new AppError(404, "CONTEST_NOT_FOUND", "Không tìm thấy cuộc thi.");
  await finalizeDueStages(contest.id);
  const now = Date.now();
  const [stages, participants, mine] = await Promise.all([
    db.contestStage.findMany({
      where: { contestId: contest.id },
      orderBy: { number: "asc" },
      select: {
        id: true,
        opensAt: true,
        closesAt: true,
        finalizedAt: true,
        advanceTop: true,
        durationMinutes: true,
      },
    }),
    db.contestParticipant.count({ where: { contestId: contest.id } }),
    db.contestParticipant.findUnique({
      where: { contestId_userId: { contestId: contest.id, userId: user.id } },
      select: {
        startedAt: true,
        finishedAt: true,
        disqualifiedAt: true,
        score: true,
      },
    }),
  ]);
  const live = admin
    ? await Promise.all([
        db.contestStageAttempt.count({
          where: { stage: { contestId: contest.id } },
        }),
        db.submission.groupBy({
          by: ["status"],
          where: { contestId: contest.id },
          _count: true,
          orderBy: { status: "asc" },
        }),
        db.contestParticipant.aggregate({
          where: { contestId: contest.id },
          _sum: { violationCount: true },
        }),
        db.contestParticipant.count({
          where: { contestId: contest.id, disqualifiedAt: { not: null } },
        }),
      ])
    : null;
  const passed = stages.map((stage) => [
    !!stage.opensAt && +stage.opensAt <= now,
    !!stage.closesAt && +stage.closesAt <= now,
  ]);
  return {
    version: createHash("sha1")
      .update(
        JSON.stringify([contest, stages, passed, participants, mine, live]),
      )
      .digest("hex"),
  };
}
