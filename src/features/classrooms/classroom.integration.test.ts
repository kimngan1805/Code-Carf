import { RoleName } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { db } from "@/lib/db";

const session = vi.hoisted(() => ({ userId: "" }));
vi.mock("@/features/auth/service", async () => {
  const { db: database } = await import("@/lib/db");
  const { AppError } = await import("@/lib/errors");
  return {
    requireRole: async (roles: string[]) => {
      const user = await database.user.findUniqueOrThrow({
        where: { id: session.userId },
        include: { role: true },
      });
      if (!roles.includes(user.role.name))
        throw new AppError(403, "FORBIDDEN", "no");
      return user;
    },
  };
});

import * as live from "./live";
import { joinAutoClasses } from "./membership";
import * as service from "./service";

const hasDatabase = Boolean(process.env.DATABASE_URL);
const prefix = `it-class-${Date.now()}`;

describe.skipIf(!hasDatabase)("classrooms (PostgreSQL integration)", () => {
  const id: Record<string, string> = {};
  let pathId = "";
  let classId = "";
  const as = (name: string) => {
    session.userId = id[name];
  };
  const mail = (name: string) => `${prefix}-${name}@local.test`;

  beforeAll(async () => {
    const roles: Record<string, RoleName> = {
      teacher: RoleName.TEACHER,
      other: RoleName.TEACHER,
      an: RoleName.STUDENT,
      binh: RoleName.STUDENT,
      chi: RoleName.STUDENT,
      dung: RoleName.STUDENT,
    };
    for (const [name, role] of Object.entries(roles)) {
      const row = await db.role.upsert({
        where: { name: role },
        update: {},
        create: { name: role },
      });
      id[name] = (
        await db.user.create({
          data: { email: mail(name), name, passwordHash: "x", roleId: row.id },
        })
      ).id;
    }
    pathId = (
      await db.path.create({
        data: {
          slug: prefix,
          title: "IT",
          published: true,
          creatorId: id.teacher,
          rooms: {
            create: [1, 2].map((position) => ({
              title: `R${position}`,
              position,
              published: true,
            })),
          },
        },
      })
    ).id;
    await db.enrollment.create({ data: { userId: id.an, pathId } });
    as("teacher");
    const created = await service.createClass({
      name: "Lớp thử",
      description: "",
      pathId,
      autoAdd: true,
      emails: `${mail("binh")}, khong-co@local.test`,
    });
    classId = created.id;
    expect(created.added).toBe(2);
    expect(created.missing).toEqual(["khong-co@local.test"]);
  });

  afterAll(async () => {
    await db.classroom.deleteMany({ where: { pathId } });
    await db.path.deleteMany({ where: { id: pathId } });
    await db.user.deleteMany({ where: { id: { in: Object.values(id) } } });
    await db.$disconnect();
  });

  const members = async () =>
    (await service.getOwnClass(classId)).members.map((item) => item.name);

  it("adds the path's learners, and enrolls people added by email", async () => {
    as("teacher");
    expect(await members()).toEqual(["an", "binh"]);
    expect(
      await db.enrollment.count({ where: { pathId, userId: id.binh } }),
    ).toBe(1);
    expect(
      await db.notification.count({
        where: { userId: id.an, type: "CLASSROOM" },
      }),
    ).toBe(1);
  });

  it("adds later learners automatically but never re-adds someone removed", async () => {
    await db.enrollment.create({ data: { userId: id.chi, pathId } });
    await joinAutoClasses(id.chi, pathId);
    as("teacher");
    await service.removeStudent(classId, id.binh);
    expect(await members()).toEqual(["an", "chi"]);
  });

  it("joins by code only while the code is open", async () => {
    const { code } = await db.classroom.findUniqueOrThrow({
      where: { id: classId },
    });
    as("dung");
    await expect(service.joinByCode("ZZZZZZ")).rejects.toThrow("Không có lớp");
    const settings = { name: "Lớp thử", description: "", autoAdd: true };
    as("teacher");
    await service.updateClass(classId, { ...settings, joinOpen: false });
    as("dung");
    await expect(service.joinByCode(code)).rejects.toThrow("khóa mã");
    as("teacher");
    await service.updateClass(classId, { ...settings, joinOpen: true });
    as("dung");
    expect(await service.joinByCode(code.toLowerCase())).toMatchObject({
      id: classId,
      already: false,
    });
    expect(
      await db.enrollment.count({ where: { pathId, userId: id.dung } }),
    ).toBe(1);
  });

  it("keeps outsiders out and hides classmates' email", async () => {
    as("other");
    await expect(service.getOwnClass(classId)).rejects.toThrow(
      "Không tìm thấy",
    );
    await expect(live.getLiveState(classId)).rejects.toThrow("Không tìm thấy");
    as("binh");
    await expect(service.getJoinedClass(classId)).rejects.toThrow(
      "Không tìm thấy",
    );
    await expect(service.createPost(classId, { body: "x" })).rejects.toThrow(
      "Không tìm thấy",
    );
    as("an");
    const view = await service.getJoinedClass(classId);
    expect(JSON.stringify(view.ranking)).not.toContain("@");
    expect(JSON.stringify({ ...view, me: null })).not.toContain(mail("chi"));
  });

  it("only opens classes on the teacher's own published paths", async () => {
    as("other");
    await expect(
      service.createClass({ name: "Lậu", pathId, autoAdd: true }),
    ).rejects.toThrow("của bạn");
  });

  it("runs a live session: attendance, one poll at a time, hidden results", async () => {
    as("teacher");
    await live.startSession(classId, { title: "Buổi 1" });
    await expect(
      live.startSession(classId, { title: "Buổi 2" }),
    ).rejects.toThrow("đang có một buổi học");
    const poll = { question: "2 + 2 = ?", options: ["3", "4"], answer: 1 };
    await live.openPoll(classId, poll);
    await expect(live.openPoll(classId, poll)).rejects.toThrow("đóng câu hỏi");

    as("an");
    const seen = (await live.getLiveState(classId))!;
    expect(seen.poll).toMatchObject({ counts: null, answer: null, mine: null });
    const pollId = seen.poll!.id;
    await live.votePoll(pollId, 0);
    await live.votePoll(pollId, 1);
    await expect(live.votePoll(pollId, 7)).rejects.toThrow("không hợp lệ");
    await live.raiseHand(classId, true);
    as("binh");
    await expect(live.votePoll(pollId, 1)).rejects.toThrow("Không tìm thấy");

    as("teacher");
    const control = (await live.getLiveState(classId))!;
    expect(control.poll).toMatchObject({ counts: [0, 1], answer: 1, voted: 1 });
    expect(control.people).toMatchObject([
      { name: "an", present: true, handRaised: true },
    ]);
    await live.closePoll(classId);
    as("an");
    await expect(live.votePoll(pollId, 0)).rejects.toThrow("đã đóng");
    expect((await live.getLiveState(classId))!.poll).toMatchObject({
      counts: [0, 1],
      answer: 1,
      mine: 1,
    });
    as("teacher");
    await live.endSession(classId);
    expect(await live.getLiveState(classId)).toBeNull();
    expect((await service.getOwnClass(classId)).sessions[0]).toMatchObject({
      attended: 1,
      polls: 1,
    });
  });

  it("lets two teachers' clicks start only one session", async () => {
    as("teacher");
    const results = await Promise.allSettled(
      [1, 2].map(() => live.startSession(classId, { title: "Cùng lúc" })),
    );
    expect(results.filter((item) => item.status === "fulfilled")).toHaveLength(
      1,
    );
    await service.setClassArchived(classId, true);
    expect(
      await db.classSession.count({
        where: { classroomId: classId, endedAt: null },
      }),
    ).toBe(0);
    as("an");
    await expect(service.getJoinedClass(classId)).rejects.toThrow(
      "Không tìm thấy",
    );
  });

  it("moderates posts", async () => {
    as("teacher");
    await service.setClassArchived(classId, false);
    await service.createPost(classId, { body: "Nhớ làm bài 7" });
    as("an");
    await service.createPost(classId, { body: "Dạ vâng" });
    const posts = await db.classroomPost.findMany({
      where: { classroomId: classId },
      orderBy: { createdAt: "asc" },
    });
    await expect(service.deletePost(posts[0].id)).rejects.toThrow(
      "Không tìm thấy",
    );
    await service.deletePost(posts[1].id);
    as("teacher");
    await service.setPostPinned(posts[0].id, true);
    expect((await service.getOwnClass(classId)).posts).toMatchObject([
      { body: "Nhớ làm bài 7", pinned: true },
    ]);
  });
});
