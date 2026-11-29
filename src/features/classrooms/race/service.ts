import { Prisma, RoleName, XpSource } from "@prisma/client";
import { requireRole } from "@/features/auth/service";
import { recordLearningActivityInTx } from "@/features/progress/activity";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { isPresent } from "../rules";
import { bad, joinedClass, ownClass, requireTeacher } from "../service";
import {
  answerText,
  BOT_COUNT,
  botAt,
  COUNTDOWN_MS,
  goalOf,
  isRight,
  LOCK_MS,
  move,
  publicQuestion,
  RACE_MINUTES,
  raceXp,
  rank,
  TEAM_NAME_MAX,
  TEAM_SIZES,
  type RaceQuestion,
} from "./rules";
import { RACE_SETS } from "./sets";

type Tx = Prisma.TransactionClient;

const NO_RACE = () =>
  new AppError(409, "RACE_NOT_OPEN", "Cuộc đua đã kết thúc.");

const isDuplicate = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === "P2002";

const questionsOf = (race: { questions: Prisma.JsonValue }) =>
  race.questions as unknown as RaceQuestion[];

const lockRace = (tx: Tx, raceId: string) =>
  tx.$queryRaw`SELECT "id" FROM "ClassRace" WHERE "id" = ${raceId} FOR UPDATE`;

/* ---------- Giảng viên ---------- */

export const raceTimes = (minutes: number) => {
  const startsAt = new Date(Date.now() + COUNTDOWN_MS);
  return { startsAt, endsAt: new Date(+startsAt + minutes * 60_000) };
};

/** Đua cá nhân thì đếm ngược ngay, đua đội thì mở phòng chờ để lập đội trước. */
export async function startRace(
  classroomId: string,
  input: {
    setId?: unknown;
    minutes?: unknown;
    teamSize?: unknown;
    bots?: unknown;
  },
) {
  const user = await requireTeacher();
  const classroom = await ownClass(user, classroomId);
  const set = RACE_SETS.find((item) => item.id === input.setId);
  if (!set) throw bad("Hãy chọn bộ câu hỏi.");
  const minutes = RACE_MINUTES.find((item) => item === input.minutes);
  if (!minutes) throw bad("Thời gian đua không hợp lệ.");
  const teamSize = TEAM_SIZES.find((item) => item === input.teamSize);
  if (!teamSize) throw bad("Số người một đội không hợp lệ.");
  const session = await db.classSession.findFirst({
    where: { classroomId: classroom.id, endedAt: null },
    select: { id: true },
  });
  if (!session)
    throw new AppError(409, "CLASS_NOT_LIVE", "Buổi học đã kết thúc.");
  try {
    await db.classRace.create({
      data: {
        sessionId: session.id,
        title: set.title,
        questions: set.questions as unknown as Prisma.InputJsonValue,
        minutes,
        teamSize,
        bots: input.bots === true ? BOT_COUNT : 0,
        ...(teamSize === 1 ? raceTimes(minutes) : {}),
      },
    });
  } catch (error) {
    if (isDuplicate(error)) throw bad("Lớp đang có một cuộc đua.");
    throw error;
  }
}

/** Đóng phòng chờ và đếm ngược. Ai chưa vào đội sẽ tự có tàu riêng. */
export async function launchRace(classroomId: string) {
  const user = await requireTeacher();
  const classroom = await ownClass(user, classroomId);
  const race = await db.classRace.findFirst({
    where: {
      endedAt: null,
      startsAt: null,
      session: { classroomId: classroom.id, endedAt: null },
    },
    select: { id: true, minutes: true },
  });
  if (!race) throw bad("Không có phòng chờ nào đang mở.");
  await db.$transaction(async (tx) => {
    await lockRace(tx, race.id);
    await tx.classRace.updateMany({
      where: { id: race.id, startsAt: null, endedAt: null },
      data: raceTimes(race.minutes),
    });
    await tx.classRaceInvite.deleteMany({
      where: { team: { raceId: race.id } },
    });
  });
}

/**
 * Chốt cuộc đua đúng một lần rồi cộng XP. Cộng riêng từng người để lỗi của một tài khoản không
 * làm mất phần của cả lớp. Đội máy không chiếm hạng nhận XP.
 */
export async function finishRace(raceId: string) {
  const { count } = await db.classRace.updateMany({
    where: { id: raceId, endedAt: null },
    data: { endedAt: new Date() },
  });
  if (count === 0) return;
  const { contest } = await db.classRace.findUniqueOrThrow({
    where: { id: raceId },
    select: { contest: true },
  });
  const teams = rank(
    await db.classRaceTeam.findMany({
      where: { raceId },
      include: { members: { select: { userId: true } } },
    }),
  );
  for (const [place, team] of teams.entries()) {
    if (contest && !team.finishedAt) continue;
    const xp = raceXp(contest ? 0 : place, team.distance);
    if (xp === 0) continue;
    for (const { userId } of team.members)
      try {
        await db.$transaction(
          async (tx) => {
            // Đua lại cuộc thi bao nhiêu lần cũng được, XP chỉ cộng ở lần về đích đầu tiên.
            if (contest) {
              await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
              const paid = await tx.classRacer.count({
                where: { userId, xp: { gt: 0 }, race: { contest } },
              });
              if (paid) return;
            }
            const claimed = await tx.classRacer.updateMany({
              where: { raceId, userId, xp: 0 },
              data: { xp },
            });
            if (claimed.count)
              await recordLearningActivityInTx(tx, {
                userId,
                xp,
                source: XpSource.CLASS_RACE,
              });
          },
          { timeout: 15_000 },
        );
      } catch (error) {
        logger.error("race.xp_failed", {
          raceId,
          userId,
          message: error instanceof Error ? error.message : String(error),
        });
      }
  }
}

export async function stopRace(classroomId: string) {
  const user = await requireTeacher();
  const classroom = await ownClass(user, classroomId);
  await stopRacesOf(classroom.id);
}

export async function stopRacesOf(classroomId: string) {
  const open = await db.classRace.findMany({
    where: { endedAt: null, session: { classroomId } },
    select: { id: true },
  });
  for (const { id } of open) await finishRace(id);
}

/* ---------- Trạng thái ---------- */

const person = { select: { id: true, name: true } } as const;

/** Cuộc đua nằm ở đâu: trong buổi học của một lớp, hay của một đội trong cuộc thi. */
export type RaceSource = Prisma.ClassRaceWhereInput;

export const classSource = (classroomId: string): RaceSource => ({
  session: { classroomId, endedAt: null },
});

const findRace = (source: RaceSource) =>
  db.classRace.findFirst({
    where: source,
    orderBy: { createdAt: "desc" },
    include: {
      teams: {
        orderBy: { createdAt: "asc" },
        include: {
          members: { include: { user: person }, orderBy: { joinedAt: "asc" } },
          invites: { include: { user: person } },
        },
      },
      session: {
        select: {
          attendances: {
            select: { userId: true, lastSeenAt: true, user: person },
          },
        },
      },
    },
  });

async function viewer(classroomId: string) {
  const user = await requireRole([
    RoleName.STUDENT,
    RoleName.TEACHER,
    RoleName.ADMIN,
  ]);
  const student = user.role.name === RoleName.STUDENT;
  const classroom = student
    ? await joinedClass(user.id, classroomId)
    : await ownClass(user, classroomId);
  return { user, student, classroom };
}

const addTeam = (
  tx: Tx,
  raceId: string,
  user: { id: string; name: string },
  name: string,
) =>
  tx.classRaceTeam.create({
    data: {
      raceId,
      name: name.slice(0, TEAM_NAME_MAX),
      captainId: user.id,
      members: { create: { raceId, userId: user.id } },
    },
  });

export async function viewRace(
  source: RaceSource,
  user: { id: string; name: string },
  student: boolean,
) {
  let race = await findRace(source);
  if (!race) return null;
  const now = Date.now();
  const inTeam = () =>
    race!.teams.some((team) =>
      team.members.some((item) => item.userId === user.id),
    );
  if (!race.endedAt && race.startsAt && race.endsAt) {
    // Đã đếm ngược mà chưa có đội (đua cá nhân, vào muộn): tự có tàu riêng.
    if (student && race.session && !inTeam()) {
      const raceId = race.id;
      try {
        await db.$transaction((tx) => addTeam(tx, raceId, user, user.name));
      } catch (error) {
        // Hai lần hỏi cùng lúc: lần kia đã tạo tàu.
        if (!isDuplicate(error)) throw error;
      }
      race = await findRace(source);
      if (!race) return null;
    }
    const here =
      race.session?.attendances.filter((item) =>
        isPresent(item.lastSeenAt, now),
      ) ?? [];
    const done = new Set(
      race.teams
        .filter((team) => team.finishedAt)
        .flatMap((team) => team.members.map((item) => item.userId)),
    );
    if (
      now >= +race.endsAt! ||
      (done.size > 0 && here.every((item) => done.has(item.userId)))
    ) {
      await finishRace(race.id);
      race = await findRace(source);
      if (!race) return null;
    }
  }
  const questions = questionsOf(race);
  const goal = goalOf(questions.length);
  const ended = !!race.endedAt;
  const startsAt = race.startsAt ? +race.startsAt : 0;
  const elapsed = startsAt
    ? (race.endedAt ? +race.endedAt : now) - startsAt
    : 0;
  const team = race.teams.find((item) =>
    item.members.some((member) => member.userId === user.id),
  );
  const playing =
    startsAt > 0 && now >= startsAt && !ended && team && !team.finishedAt;
  const humans = rank(race.teams);
  const boats = rank([
    ...humans.map((item, place) => ({
      id: item.id,
      name: item.name,
      bot: false,
      crew: item.members.map((member) => member.user.name),
      distance: item.distance,
      streak: item.streak,
      stuck: !!item.lockedUntil && +item.lockedUntil > now,
      movedAt: item.movedAt,
      finishedAt: item.finishedAt,
      // Cuộc thi chỉ cộng XP một lần nên hiện đúng số đã cộng.
      xp: !ended
        ? 0
        : race!.contest
          ? Math.max(0, ...item.members.map((member) => member.xp))
          : raceXp(place, item.distance),
      order: +item.createdAt,
    })),
    ...Array.from({ length: startsAt ? race.bots : 0 }, (_, index) => {
      const bot = botAt(race.id, index, questions.length, elapsed);
      return {
        id: bot.id,
        name: bot.name,
        bot: true,
        crew: [] as string[],
        distance: bot.distance,
        streak: bot.streak,
        stuck: bot.stuck,
        movedAt: new Date(startsAt + bot.movedMs),
        finishedAt:
          bot.finishMs === null ? null : new Date(startsAt + bot.finishMs),
        xp: 0,
        order: startsAt + index,
      };
    }),
  ]);
  const taken = new Set(
    race.teams.flatMap((item) => item.members.map((member) => member.userId)),
  );
  return {
    id: race.id,
    title: race.title,
    /** Giờ máy chủ, để mọi máy đếm ngược khớp nhau. */
    now,
    minutes: race.minutes,
    startsAt,
    endsAt: race.endsAt ? +race.endsAt : 0,
    ended,
    total: questions.length,
    goal,
    teamSize: race.teamSize,
    bots: race.bots,
    /** Phòng chờ lập đội, chỉ có trước khi đếm ngược. */
    lobby:
      !startsAt && !ended
        ? {
            me: user.id,
            teams: race.teams.map((item) => ({
              id: item.id,
              name: item.name,
              captainId: item.captainId,
              members: item.members.map((member) => member.user),
              invited: item.invites.map((invite) => invite.user),
            })),
            free: (race.session?.attendances ?? [])
              .filter(
                (item) =>
                  isPresent(item.lastSeenAt, now) && !taken.has(item.userId),
              )
              .map((item) => item.user),
            invites: race.teams
              .filter((item) =>
                item.invites.some((invite) => invite.userId === user.id),
              )
              .map((item) => ({
                teamId: item.id,
                team: item.name,
                from:
                  item.members.find(
                    (member) => member.userId === item.captainId,
                  )?.user.name ?? "",
                size: item.members.length,
              })),
          }
        : null,
    racers: boats.map((item) => ({
      id: item.id,
      name: item.name,
      bot: item.bot,
      crew: item.crew,
      distance: item.distance,
      streak: item.streak,
      stuck: item.stuck,
      finishMs: item.finishedAt ? +item.finishedAt - startsAt : null,
      xp: item.xp,
      order: item.order,
    })),
    mine: team
      ? {
          id: team.id,
          current: team.current,
          streak: team.streak,
          lockedUntil: team.lockedUntil ? +team.lockedUntil : 0,
          finished: !!team.finishedAt,
          crew: team.members.length,
          /** Đồng đội vừa trả lời (không phải mình). */
          lastBy:
            team.lastUserId && team.lastUserId !== user.id
              ? (team.members.find((item) => item.userId === team.lastUserId)
                  ?.user.name ?? "")
              : "",
        }
      : null,
    question:
      playing && team.current < questions.length
        ? publicQuestion(questions[team.current])
        : null,
    review: ended
      ? questions
          .map((question, index) => ({
            index,
            prompt: question.prompt,
            code: question.code ?? null,
            answer: answerText(question),
            explanation: question.explanation,
            misses: race.teams.reduce(
              (sum, item) =>
                sum + item.misses.filter((miss) => miss === index).length,
              0,
            ),
            teams: race.teams.filter((item) => item.misses.includes(index))
              .length,
          }))
          .sort((a, b) => b.teams - a.teams || b.misses - a.misses)
      : null,
  };
}

export type RaceState = NonNullable<Awaited<ReturnType<typeof viewRace>>>;

export async function getRace(classroomId: string) {
  const { user, student, classroom } = await viewer(classroomId);
  return viewRace(classSource(classroom.id), user, student);
}

/* ---------- Trả lời ---------- */

/**
 * Trả lời câu cả đội đang làm, ai trong đội trả lời trước thì tính. Sai thì cả đội phải chờ rồi
 * làm lại chính câu đó.
 */
export async function answerRace(
  source: RaceSource,
  userId: string,
  raceId: string,
  input: { index?: unknown; answer?: unknown },
) {
  return db.$transaction(async (tx) => {
    // Giữ cuộc đua mở đến khi ghi xong: không có câu trả lời nào lọt vào sau khi đã chốt hạng.
    await tx.$queryRaw`SELECT "id" FROM "ClassRace" WHERE "id" = ${raceId} FOR SHARE`;
    const member = await tx.classRacer.findUnique({
      where: { raceId_userId: { raceId, userId } },
      select: { teamId: true },
    });
    if (!member) throw NO_RACE();
    await tx.$queryRaw`SELECT "id" FROM "ClassRaceTeam" WHERE "id" = ${member.teamId} FOR UPDATE`;
    const [race, team] = await Promise.all([
      tx.classRace.findFirst({
        where: {
          AND: [source, { id: raceId, endedAt: null }],
        },
      }),
      tx.classRaceTeam.findUnique({ where: { id: member.teamId } }),
    ]);
    const now = new Date();
    if (
      !race?.startsAt ||
      !race.endsAt ||
      !team ||
      now < race.startsAt ||
      now >= race.endsAt
    )
      throw NO_RACE();
    if (team.finishedAt || team.current !== input.index) return null;
    if (team.lockedUntil && team.lockedUntil > now) return null;
    const questions = questionsOf(race);
    const correct = isRight(questions[team.current], input.answer);
    const next = move(team, correct, questions.length);
    await tx.classRaceTeam.update({
      where: { id: team.id },
      data: correct
        ? {
            current: next.current,
            distance: next.distance,
            streak: next.streak,
            movedAt: now,
            lockedUntil: null,
            lastUserId: userId,
            finishedAt: next.finished ? now : null,
          }
        : {
            streak: 0,
            lastUserId: userId,
            lockedUntil: new Date(+now + LOCK_MS),
            misses: { push: team.current },
          },
    });
    return correct;
  });
}

/* ---------- Phòng chờ ---------- */

/** Mọi thay đổi đội đều khóa cuộc đua nên không vượt số người, không lọt vào sau khi đã đếm ngược. */
async function inLobby(
  classroomId: string,
  raceId: string,
  task: (tx: Tx, race: { id: string; teamSize: number }) => Promise<void>,
) {
  await db.$transaction(async (tx) => {
    await lockRace(tx, raceId);
    const race = await tx.classRace.findFirst({
      where: {
        id: raceId,
        startsAt: null,
        endedAt: null,
        session: { classroomId, endedAt: null },
      },
      select: { id: true, teamSize: true },
    });
    if (!race) throw bad("Phòng chờ đã đóng.");
    await task(tx, race);
  });
}

const teamOf = (tx: Tx, raceId: string, userId: string) =>
  tx.classRaceTeam.findFirst({
    where: { raceId, members: { some: { userId } } },
    include: { members: { orderBy: { joinedAt: "asc" } } },
  });

/** Rời đội: đội trưởng rời thì người vào sớm nhất lên thay, hết người thì đội tan. */
async function quit(tx: Tx, raceId: string, userId: string) {
  const team = await teamOf(tx, raceId, userId);
  if (!team) return;
  const rest = team.members.filter((item) => item.userId !== userId);
  if (rest.length === 0) {
    await tx.classRaceTeam.delete({ where: { id: team.id } });
    return;
  }
  await tx.classRacer.delete({ where: { raceId_userId: { raceId, userId } } });
  if (team.captainId === userId)
    await tx.classRaceTeam.update({
      where: { id: team.id },
      data: { captainId: rest[0].userId },
    });
}

async function createTeam(
  classroomId: string,
  user: { id: string; name: string },
  raceId: string,
  rawName: unknown,
) {
  const name =
    typeof rawName === "string" ? rawName.normalize("NFC").trim() : "";
  if (!name || [...name].length > TEAM_NAME_MAX)
    throw bad(`Tên đội từ 1 đến ${TEAM_NAME_MAX} ký tự.`);
  await inLobby(classroomId, raceId, async (tx) => {
    const same = await tx.classRaceTeam.findFirst({
      where: {
        raceId,
        name: { equals: name, mode: "insensitive" },
        members: { none: { userId: user.id } },
      },
    });
    if (same) throw bad("Đã có đội tên này.");
    if (await teamOf(tx, raceId, user.id))
      throw bad("Bạn đang ở trong một đội.");
    await addTeam(tx, raceId, user, name);
    await tx.classRaceInvite.deleteMany({
      where: { userId: user.id, team: { raceId } },
    });
  });
}

/** Mời bạn cùng lớp đang ở trong phòng học. */
async function invite(
  classroomId: string,
  userId: string,
  raceId: string,
  friendId: unknown,
) {
  if (typeof friendId !== "string") throw bad("Hãy chọn bạn để mời.");
  await inLobby(classroomId, raceId, async (tx, race) => {
    const team = await teamOf(tx, raceId, userId);
    if (!team) throw bad("Hãy lập đội trước khi mời.");
    if (team.members.length >= race.teamSize) throw bad("Đội đã đủ người.");
    const friend = await tx.classroomMember.findFirst({
      where: {
        classroomId,
        userId: friendId,
        removedAt: null,
        user: {
          classAttendances: {
            some: { session: { races: { some: { id: raceId } } } },
          },
        },
      },
    });
    if (!friend) throw bad("Bạn này chưa vào phòng học.");
    if (await teamOf(tx, raceId, friendId))
      throw bad("Bạn này đã vào một đội.");
    await tx.classRaceInvite.createMany({
      data: [{ teamId: team.id, userId: friendId }],
      skipDuplicates: true,
    });
  });
}

async function reply(
  classroomId: string,
  userId: string,
  raceId: string,
  teamId: unknown,
  accept: boolean,
) {
  if (typeof teamId !== "string") throw bad("Lời mời không hợp lệ.");
  await inLobby(classroomId, raceId, async (tx, race) => {
    const found = await tx.classRaceInvite.findFirst({
      where: { teamId, userId, team: { raceId } },
      include: { team: { include: { members: true } } },
    });
    if (!found) throw bad("Lời mời không còn hiệu lực.");
    if (!accept) {
      await tx.classRaceInvite.delete({
        where: { teamId_userId: { teamId, userId } },
      });
      return;
    }
    if (found.team.members.length >= race.teamSize)
      throw bad("Đội đã đủ người.");
    if (await teamOf(tx, raceId, userId))
      throw bad("Bạn đang ở trong một đội.");
    await tx.classRacer.create({ data: { raceId, userId, teamId } });
    await tx.classRaceInvite.deleteMany({
      where: { userId, team: { raceId } },
    });
  });
}

/** Mọi thao tác của học viên trong cuộc đua, trả về trạng thái mới nhất. */
export async function actRace(classroomId: string, input: unknown) {
  const { user, student, classroom } = await viewer(classroomId);
  const body = (input ?? {}) as Record<string, unknown>;
  if (!student || typeof body.raceId !== "string") throw NO_RACE();
  const { raceId } = body;
  let right: boolean | null = null;
  switch (body.op) {
    case "answer":
      right = await answerRace(
        classSource(classroom.id),
        user.id,
        raceId,
        body,
      );
      break;
    case "team":
      await createTeam(classroom.id, user, raceId, body.name);
      break;
    case "invite":
      await invite(classroom.id, user.id, raceId, body.userId);
      break;
    case "accept":
    case "decline":
      await reply(
        classroom.id,
        user.id,
        raceId,
        body.teamId,
        body.op === "accept",
      );
      break;
    case "leave":
      await inLobby(classroom.id, raceId, (tx) => quit(tx, raceId, user.id));
      break;
    default:
      throw bad("Thao tác không hợp lệ.");
  }
  return { right, race: await viewRace(classSource(classroom.id), user, true) };
}
