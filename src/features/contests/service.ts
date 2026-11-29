import { RoleName } from "@prisma/client";
import { requireRole } from "@/features/auth/service";
import { AppError } from "@/lib/errors";
import {
  findPublishedContest,
  listContests,
  listRegisteredContestIds,
  findContestParticipant,
  registerContestParticipant,
  removeContestParticipant,
} from "./repository";
import {
  listStageStandings,
  loadOverallRanking,
  loadStageState,
} from "./stage-repository";
import { earlierInRound } from "./stages";
import { listOwnStageWork } from "./own-work";
import { isContestVisible } from "./visibility";
import {
  assertParticipantCanEnter,
  assertRegistrationOpen,
  getAttemptDeadline,
} from "./access";
export async function getContests() {
  const user = await requireRole(Object.values(RoleName));
  const [contests, registeredIds] = await Promise.all([
    listContests(),
    listRegisteredContestIds(user.id),
  ]);
  const registered = new Set(registeredIds);
  return {
    contests: contests
      .filter((contest) => isContestVisible(contest.slug))
      .map((contest) => ({
        ...contest,
        registered: registered.has(contest.id),
      })),
    serverNow: Date.now(),
  };
}

export async function getContest(slug: string) {
  const user = await requireRole(Object.values(RoleName));
  const contest = isContestVisible(slug)
    ? await findPublishedContest(slug)
    : null;
  if (!contest)
    throw new AppError(404, "CONTEST_NOT_FOUND", "Không tìm thấy cuộc thi.");
  // Cuộc thi theo chặng: chốt các chặng đã tới hạn trước, rồi mới đọc lượt thi của thí sinh.
  const stageState = await loadStageState(contest.id, user.id);
  const participant = await findContestParticipant(contest.id, user.id);
  const now = Date.now();
  const canViewStandings =
    user.role.name === RoleName.ADMIN ||
    (user.role.name === RoleName.STUDENT && !!participant);
  const standings = canViewStandings
    ? await Promise.all(
        stageState.stages
          .filter((stage) => stage.finalizedAt)
          .map(async (stage) => {
            const index = stageState.stages.indexOf(stage);
            const next = stageState.stages[index + 1];
            return {
              roundEnd: !!next && next.round !== stage.round,
              last: !next,
              cumulative: earlierInRound(stageState.stages, index).length > 0,
              number: stage.number,
              name: stage.name,
              round: stage.round,
              advanceTop: stage.advanceTop,
              entries: (await listStageStandings(stage.id)).map((entry) => ({
                rank: entry.rank,
                name: entry.user.name,
                score: entry.score,
                timeMs: entry.timeMs,
                entered: entry.entered,
                advanced: entry.advanced,
                totalScore: entry.totalScore,
                totalTimeMs: entry.totalTimeMs,
                me: entry.userId === user.id,
              })),
            };
          }),
      )
    : [];
  const [overall, ownWork] = await Promise.all([
    canViewStandings && standings.length
      ? loadOverallRanking(contest.id, stageState.stages)
      : [],
    participant ? listOwnStageWork(contest.id, user.id, stageState.stages) : [],
  ]);
  return {
    ...contest,
    overall: overall.map((entry) => ({
      ...entry,
      me: entry.userId === user.id,
    })),
    ownWork,
    stages: stageState.stages.map((stage) => ({
      number: stage.number,
      name: stage.name,
      round: stage.round,
      count: stage.exerciseCount,
      durationMinutes: stage.durationMinutes,
      opensAt: stage.opensAt?.toISOString() ?? null,
      closesAt: stage.closesAt?.toISOString() ?? null,
      advanceTop: stage.advanceTop,
      finalized: !!stage.finalizedAt,
      // Người chưa đăng ký chỉ thấy lịch chặng, không có trạng thái thi của riêng mình.
      status: participant
        ? stage.status
        : stage.finalizedAt
          ? ("closed" as const)
          : stage.opensAt && now < +stage.opensAt
            ? ("upcoming" as const)
            : stage.closesAt && now >= +stage.closesAt
              ? ("closed" as const)
              : ("open" as const),
      result: participant ? stage.result : null,
    })),
    stageStandings: standings,
    currentStage: participant ? (stageState.current?.number ?? null) : null,
    participant: participant
      ? { ...participant, deadlineAt: getAttemptDeadline(contest, participant) }
      : null,
    canParticipate: user.role.name === RoleName.STUDENT,
    serverNow: Date.now(),
  };
}

export async function registerForContest(slug: string) {
  const user = await requireRole([RoleName.STUDENT]);
  const contest = await findPublishedContest(slug);
  if (!contest)
    throw new AppError(404, "CONTEST_NOT_FOUND", "Không tìm thấy cuộc thi.");
  assertRegistrationOpen(contest, Date.now());
  return registerContestParticipant(contest.id, user.id);
}

/** Hủy đăng ký khi còn trong hạn đăng ký và chưa vào thi. */
export async function unregisterFromContest(slug: string) {
  const user = await requireRole([RoleName.STUDENT]);
  const contest = await findPublishedContest(slug);
  if (!contest)
    throw new AppError(404, "CONTEST_NOT_FOUND", "Không tìm thấy cuộc thi.");
  assertRegistrationOpen(contest, Date.now());
  const participant = await findContestParticipant(contest.id, user.id);
  if (participant?.startedAt || participant?.disqualifiedAt)
    throw new AppError(
      409,
      "ALREADY_STARTED",
      "Bạn đã vào thi hoặc bị truất quyền nên không hủy đăng ký được.",
    );
  await removeContestParticipant(contest.id, user.id);
  return { registered: false };
}

export async function getContestEntry(slug: string) {
  const user = await requireRole([RoleName.STUDENT]);
  const contest = await findPublishedContest(slug);
  if (!contest)
    throw new AppError(404, "CONTEST_NOT_FOUND", "Không tìm thấy cuộc thi.");
  const participant = await findContestParticipant(contest.id, user.id);
  const serverNow = Date.now();
  assertParticipantCanEnter(contest, participant, serverNow);
  return {
    contest,
    participant,
    deadlineAt: getAttemptDeadline(contest, participant)!,
    userId: user.id,
    serverNow,
  };
}
