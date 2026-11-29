import { Prisma, RoleName } from "@prisma/client";
import { requireRole } from "@/features/auth/service";
import {
  answerRace,
  finishRace,
  raceTimes,
  viewRace,
} from "@/features/classrooms/race/service";
import {
  BOT_COUNT,
  seeded,
  TEAM_NAME_MAX,
  type RaceQuestion,
} from "@/features/classrooms/race/rules";
import { RACE_SETS } from "@/features/classrooms/race/sets";
import { createNotifications } from "@/features/notifications/repository";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import {
  ENTRY_SIZES,
  findRaceContest,
  RACE_CONTESTS,
  RACE_MINUTES_CONTEST,
  raceHref,
} from "./catalog";

type Tx = Prisma.TransactionClient;
type Account = Awaited<ReturnType<typeof requireRole>>;

const bad = (message: string) => new AppError(400, "INVALID_RACE", message);

const isDuplicate = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === "P2002";

function contestOf(slug: unknown) {
  const contest = findRaceContest(slug);
  if (!contest)
    throw new AppError(404, "RACE_NOT_FOUND", "Không tìm thấy cuộc thi.");
  return contest;
}

const requireStudent = () => requireRole([RoleName.STUDENT]);

const myEntry = (slug: string, userId: string, client: Tx = db) =>
  client.raceEntry.findFirst({
    where: { contest: slug, members: { some: { userId } } },
    include: { members: { orderBy: { joinedAt: "asc" } } },
  });

/** Khóa lượt đăng ký: hai người cùng bấm thì làm lần lượt. */
const lockEntry = (tx: Tx, entryId: string) =>
  tx.$queryRaw`SELECT "id" FROM "RaceEntry" WHERE "id" = ${entryId} FOR UPDATE`;

async function assertNotRacing(tx: Tx, entryId: string) {
  const racing = await tx.classRace.count({
    where: { entryId, endedAt: null, endsAt: { gt: new Date() } },
  });
  if (racing) throw bad("Đội đang đua, hãy đua xong đã.");
}

/* ---------- Đăng ký ---------- */

const cleanName = (value: unknown) => {
  const name = typeof value === "string" ? value.normalize("NFC").trim() : "";
  if (!name || [...name].length > TEAM_NAME_MAX)
    throw bad(`Tên đội từ 1 đến ${TEAM_NAME_MAX} ký tự.`);
  return name;
};

export async function register(slug: unknown, input: Record<string, unknown>) {
  const user = await requireStudent();
  const contest = contestOf(slug);
  const size = ENTRY_SIZES.find((item) => item === input.size);
  if (!size) throw bad("Số người một đội không hợp lệ.");
  const name =
    size === 1
      ? user.name.slice(0, TEAM_NAME_MAX) || "Thuyền trưởng"
      : cleanName(input.name);
  try {
    await db.$transaction(async (tx) => {
      await tx.raceEntry.create({
        data: {
          contest: contest.slug,
          name,
          size,
          captainId: user.id,
          members: { create: { contest: contest.slug, userId: user.id } },
        },
      });
      await tx.raceEntryInvite.deleteMany({
        where: { userId: user.id, entry: { contest: contest.slug } },
      });
    });
  } catch (error) {
    if (isDuplicate(error)) throw bad("Bạn đã đăng ký cuộc thi này rồi.");
    throw error;
  }
}

/** Đội trưởng mời bạn bằng email tài khoản học viên. */
export async function invite(slug: unknown, email: unknown) {
  const user = await requireStudent();
  const contest = contestOf(slug);
  const address = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!address) throw bad("Hãy nhập email của bạn cùng đội.");
  const entry = await myEntry(contest.slug, user.id);
  if (!entry) throw bad("Hãy đăng ký trước khi mời bạn.");
  if (entry.captainId !== user.id)
    throw bad("Chỉ đội trưởng mời được bạn vào đội.");
  const friend = await db.user.findFirst({
    where: {
      email: { equals: address, mode: "insensitive" },
      role: { name: RoleName.STUDENT },
    },
    select: { id: true },
  });
  if (!friend) throw bad("Không có tài khoản học viên dùng email này.");
  if (friend.id === user.id) throw bad("Đây là email của bạn.");
  await db.$transaction(async (tx) => {
    await lockEntry(tx, entry.id);
    const fresh = await tx.raceEntry.findUnique({
      where: { id: entry.id },
      include: { _count: { select: { members: true, invites: true } } },
    });
    if (!fresh) throw bad("Đội không còn nữa.");
    if (fresh._count.members >= fresh.size) throw bad("Đội đã đủ người.");
    if (fresh._count.invites >= 10)
      throw bad("Đội đang có quá nhiều lời mời chờ trả lời.");
    if (await myEntry(contest.slug, friend.id, tx))
      throw bad("Bạn này đã đăng ký cuộc thi rồi.");
    await tx.raceEntryInvite.createMany({
      data: [{ entryId: entry.id, userId: friend.id }],
      skipDuplicates: true,
    });
  });
  try {
    await createNotifications([
      {
        userId: friend.id,
        type: "CONTEST_ANNOUNCEMENT",
        title: `${user.name} mời bạn vào ${entry.name}`,
        body: `${contest.title}: vào trang cuộc thi để trả lời lời mời.`,
        href: raceHref(contest.slug),
        dedupeKey: `race-invite:${entry.id}`,
      },
    ]);
  } catch (error) {
    logger.error("race.invite_notify_failed", {
      entryId: entry.id,
      message: error instanceof Error ? error.message : String(error),
    });
  }
}

export async function cancelInvite(slug: unknown, friendId: unknown) {
  const user = await requireStudent();
  const contest = contestOf(slug);
  if (typeof friendId !== "string") throw bad("Lời mời không hợp lệ.");
  await db.raceEntryInvite.deleteMany({
    where: {
      userId: friendId,
      entry: { contest: contest.slug, captainId: user.id },
    },
  });
}

export async function reply(slug: unknown, entryId: unknown, accept: boolean) {
  const user = await requireStudent();
  const contest = contestOf(slug);
  if (typeof entryId !== "string") throw bad("Lời mời không hợp lệ.");
  try {
    await db.$transaction(async (tx) => {
      await lockEntry(tx, entryId);
      const found = await tx.raceEntryInvite.findFirst({
        where: { entryId, userId: user.id, entry: { contest: contest.slug } },
        include: {
          entry: { include: { _count: { select: { members: true } } } },
        },
      });
      if (!found) throw bad("Lời mời không còn hiệu lực.");
      if (!accept) {
        await tx.raceEntryInvite.delete({
          where: { entryId_userId: { entryId, userId: user.id } },
        });
        return;
      }
      if (found.entry._count.members >= found.entry.size)
        throw bad("Đội đã đủ người.");
      await assertNotRacing(tx, entryId);
      await tx.raceEntryMember.create({
        data: { contest: contest.slug, userId: user.id, entryId },
      });
      await tx.raceEntryInvite.deleteMany({
        where: { userId: user.id, entry: { contest: contest.slug } },
      });
    });
  } catch (error) {
    if (isDuplicate(error)) throw bad("Bạn đã đăng ký cuộc thi này rồi.");
    throw error;
  }
}

/** Hủy đăng ký hoặc rời đội. Đội trưởng rời thì người vào sớm nhất lên thay. */
export async function leave(slug: unknown) {
  const user = await requireStudent();
  const contest = contestOf(slug);
  await db.$transaction(async (tx) => {
    const own = await myEntry(contest.slug, user.id, tx);
    if (!own) return;
    await lockEntry(tx, own.id);
    const entry = await myEntry(contest.slug, user.id, tx);
    if (!entry) return;
    await assertNotRacing(tx, entry.id);
    const rest = entry.members.filter((item) => item.userId !== user.id);
    if (rest.length === 0) {
      await tx.raceEntry.delete({ where: { id: entry.id } });
      return;
    }
    await tx.raceEntryMember.delete({
      where: { contest_userId: { contest: contest.slug, userId: user.id } },
    });
    if (entry.captainId === user.id)
      await tx.raceEntry.update({
        where: { id: entry.id },
        data: { captainId: rest[0].userId },
      });
  });
}

/* ---------- Vào đua ---------- */

/** Xáo thứ tự câu để lần đua sau không chỉ là nhớ đáp án theo thứ tự. */
const shuffled = (questions: RaceQuestion[]) => {
  const key = `${Date.now()}-${Math.random()}`;
  return questions
    .map((question, index) => ({ question, at: seeded(`${key}-${index}`) }))
    .sort((a, b) => a.at - b.at)
    .map((item) => item.question);
};

/** Bất kỳ ai trong đội bấm xuất phát thì cả đội cùng đua; đang đua thì vào tiếp cuộc đó. */
export async function launch(slug: unknown) {
  const user = await requireStudent();
  const contest = contestOf(slug);
  const set = RACE_SETS.find((item) => item.id === contest.setId)!;
  const entry = await myEntry(contest.slug, user.id);
  if (!entry) throw bad("Hãy đăng ký trước khi vào đua.");
  const overdue = await db.classRace.findMany({
    where: { entryId: entry.id, endedAt: null, endsAt: { lte: new Date() } },
    select: { id: true },
  });
  for (const { id } of overdue) await finishRace(id);
  try {
    await db.$transaction(async (tx) => {
      await lockEntry(tx, entry.id);
      const fresh = await tx.raceEntry.findUnique({
        where: { id: entry.id },
        include: { members: { orderBy: { joinedAt: "asc" } } },
      });
      if (!fresh?.members.some((item) => item.userId === user.id))
        throw bad("Bạn không còn trong đội này.");
      const open = await tx.classRace.count({
        where: { entryId: entry.id, endedAt: null },
      });
      if (open) return;
      const race = await tx.classRace.create({
        data: {
          contest: contest.slug,
          entryId: entry.id,
          title: contest.title,
          questions: shuffled(
            set.questions,
          ) as unknown as Prisma.InputJsonValue,
          minutes: RACE_MINUTES_CONTEST,
          teamSize: fresh.size,
          bots: BOT_COUNT,
          ...raceTimes(RACE_MINUTES_CONTEST),
        },
      });
      const team = await tx.classRaceTeam.create({
        data: { raceId: race.id, name: fresh.name, captainId: fresh.captainId },
      });
      await tx.classRacer.createMany({
        data: fresh.members.map(({ userId }) => ({
          raceId: race.id,
          userId,
          teamId: team.id,
        })),
      });
    });
  } catch (error) {
    if (!isDuplicate(error)) throw error;
  }
}

const sourceOf = (entryId: string) => ({ entryId });

/** Cuộc đua mới nhất của đội mình; null khi chưa đăng ký hoặc chưa đua lần nào. */
export async function getContestRace(slug: unknown) {
  const user = await requireStudent();
  const contest = contestOf(slug);
  const entry = await myEntry(contest.slug, user.id);
  return entry ? viewRace(sourceOf(entry.id), user, true) : null;
}

export async function actContestRace(slug: unknown, input: unknown) {
  const user = await requireStudent();
  const contest = contestOf(slug);
  const body = (input ?? {}) as Record<string, unknown>;
  const entry = await myEntry(contest.slug, user.id);
  if (!entry || body.op !== "answer" || typeof body.raceId !== "string")
    throw bad("Thao tác không hợp lệ.");
  const right = await answerRace(
    sourceOf(entry.id),
    user.id,
    body.raceId,
    body,
  );
  return { right, race: await viewRace(sourceOf(entry.id), user, true) };
}

/* ---------- Xem ---------- */

/** Thành tích tốt nhất của từng đội hình, nhanh nhất đứng trên. */
async function standings(slug: string) {
  const boats = await db.classRaceTeam.findMany({
    where: { race: { contest: slug }, finishedAt: { not: null } },
    select: {
      id: true,
      name: true,
      finishedAt: true,
      race: { select: { startsAt: true } },
      members: {
        orderBy: { userId: "asc" },
        select: { userId: true, user: { select: { name: true } } },
      },
    },
    take: 2000,
    orderBy: { finishedAt: "desc" },
  });
  const best = new Map<
    string,
    { id: string; name: string; crew: string[]; userIds: string[]; ms: number }
  >();
  for (const boat of boats) {
    if (!boat.finishedAt || !boat.race.startsAt || !boat.members.length)
      continue;
    const userIds = boat.members.map((item) => item.userId);
    const key = userIds.join(",");
    const ms = +boat.finishedAt - +boat.race.startsAt;
    const known = best.get(key);
    if (!known || ms < known.ms)
      best.set(key, {
        id: boat.id,
        name: boat.name,
        crew: boat.members.map((item) => item.user.name),
        userIds,
        ms,
      });
  }
  return [...best.values()].sort((a, b) => a.ms - b.ms);
}

const viewerOf = () =>
  requireRole([
    RoleName.STUDENT,
    RoleName.TEACHER,
    RoleName.GRADER,
    RoleName.ADMIN,
  ]);

async function entryView(slug: string, user: Account) {
  const entry = await db.raceEntry.findFirst({
    where: { contest: slug, members: { some: { userId: user.id } } },
    include: {
      members: {
        orderBy: { joinedAt: "asc" },
        include: { user: { select: { id: true, name: true } } },
      },
      invites: { include: { user: { select: { id: true, name: true } } } },
      races: {
        where: { endedAt: null, endsAt: { gt: new Date() } },
        select: { id: true },
        take: 1,
      },
    },
  });
  return entry
    ? {
        name: entry.name,
        size: entry.size,
        captain: entry.captainId === user.id,
        captainId: entry.captainId,
        members: entry.members.map((item) => item.user),
        invited: entry.invites.map((item) => item.user),
        racing: entry.races.length > 0,
      }
    : null;
}

export async function getRaceContest(slug: unknown) {
  const user = await viewerOf();
  const contest = contestOf(slug);
  const student = user.role.name === RoleName.STUDENT;
  const [entry, invites, board, entrants] = await Promise.all([
    student ? entryView(contest.slug, user) : null,
    student
      ? db.raceEntryInvite.findMany({
          where: { userId: user.id, entry: { contest: contest.slug } },
          include: {
            entry: {
              include: {
                members: {
                  include: { user: { select: { id: true, name: true } } },
                },
              },
            },
          },
        })
      : [],
    standings(contest.slug),
    db.raceEntryMember.count({ where: { contest: contest.slug } }),
  ]);
  const mine = board.findIndex((item) => item.userIds.includes(user.id));
  return {
    contest,
    student,
    entrants,
    questions:
      RACE_SETS.find((item) => item.id === contest.setId)?.questions.length ??
      0,
    entry,
    invites: invites.map((item) => ({
      entryId: item.entryId,
      name: item.entry.name,
      size: item.entry.size,
      members: item.entry.members.length,
      from:
        item.entry.members.find(
          (member) => member.userId === item.entry.captainId,
        )?.user.name ?? "",
    })),
    best: mine >= 0 ? { rank: mine + 1, ms: board[mine].ms } : null,
    board: board.slice(0, 20).map((item) => ({
      id: item.id,
      name: item.name,
      crew: item.crew,
      ms: item.ms,
      mine: item.userIds.includes(user.id),
    })),
  };
}

export type RaceContestView = Awaited<ReturnType<typeof getRaceContest>>;

/** Thẻ cuộc thi ở trang danh sách. `userId` null = khách. */
export async function listRaceContests(userId: string | null) {
  const [counts, mine] = await Promise.all([
    db.raceEntryMember.groupBy({ by: ["contest"], _count: { _all: true } }),
    userId
      ? db.raceEntryMember.findMany({
          where: { userId },
          select: { contest: true },
        })
      : [],
  ]);
  return RACE_CONTESTS.map((item) => ({
    ...item,
    href: raceHref(item.slug),
    entrants:
      counts.find((count) => count.contest === item.slug)?._count._all ?? 0,
    registered: mine.some((entry) => entry.contest === item.slug),
  }));
}

export type RaceContestCard = Awaited<
  ReturnType<typeof listRaceContests>
>[number];
