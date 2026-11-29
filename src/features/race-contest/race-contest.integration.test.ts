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

import type { RaceQuestion } from "@/features/classrooms/race/rules";
import * as service from "./service";

const prefix = `it-race-${Date.now()}`;

describe.skipIf(!process.env.DATABASE_URL)(
  "race contest (PostgreSQL integration)",
  () => {
    const id: Record<string, string> = {};
    const raceIds: string[] = [];
    const mail = (name: string) => `${prefix}-${name}@local.test`;
    const as = (name: string) => {
      session.userId = id[name];
    };
    const xp = async (name: string) =>
      (await db.user.findUniqueOrThrow({ where: { id: id[name] } })).xp;

    beforeAll(async () => {
      const roles: Record<string, RoleName> = {
        an: RoleName.STUDENT,
        binh: RoleName.STUDENT,
        chi: RoleName.STUDENT,
        dung: RoleName.STUDENT,
        thay: RoleName.TEACHER,
      };
      for (const [name, role] of Object.entries(roles)) {
        const row = await db.role.upsert({
          where: { name: role },
          update: {},
          create: { name: role },
        });
        id[name] = (
          await db.user.create({
            data: {
              email: mail(name),
              name,
              passwordHash: "x",
              roleId: row.id,
            },
          })
        ).id;
      }
    });
    afterAll(async () => {
      const users = Object.values(id);
      const races = await db.classRacer.findMany({
        where: { userId: { in: users } },
        select: { raceId: true },
      });
      await db.classRace.deleteMany({
        where: { id: { in: races.map((item) => item.raceId) } },
      });
      await db.raceEntry.deleteMany({ where: { captainId: { in: users } } });
      await db.user.deleteMany({ where: { id: { in: users } } });
      await db.$disconnect();
    });

    /** Bỏ qua đếm ngược rồi trả lời đúng hết. */
    async function finish(slug: string, names: string[]) {
      as(names[0]);
      const race = (await service.getContestRace(slug))!;
      raceIds.push(race.id);
      const row = await db.classRace.update({
        where: { id: race.id },
        data: { startsAt: new Date(Date.now() - 5000) },
      });
      const questions = row.questions as unknown as RaceQuestion[];
      for (let index = 0; index < questions.length; index++) {
        as(names[index % names.length]);
        const state = (await service.getContestRace(slug))!;
        if (state.ended) return state;
        const question = questions[index];
        const result = await service.actContestRace(slug, {
          op: "answer",
          raceId: race.id,
          index,
          answer:
            question.kind === "choose" ? question.answer : question.keys[0],
        });
        expect(result.right).toBe(true);
      }
      return (await service.getContestRace(slug))!;
    }

    it("registers once, alone, and races bots without a class or a teacher", async () => {
      as("an");
      await expect(service.launch("cpp")).rejects.toThrow("đăng ký trước");
      const both = await Promise.allSettled(
        [1, 2].map(() => service.register("cpp", { size: 1 })),
      );
      expect(both.filter((item) => item.status === "fulfilled")).toHaveLength(
        1,
      );
      await Promise.all([service.launch("cpp"), service.launch("cpp")]);
      const race = (await service.getContestRace("cpp"))!;
      expect(race.question).toBeNull();
      expect(race.racers).toHaveLength(4);
      expect(
        await db.classRace.count({ where: { entry: { captainId: id.an } } }),
      ).toBe(1);
      await expect(service.leave("cpp")).rejects.toThrow("đang đua");
      const before = await xp("an");
      const done = await finish("cpp", ["an"]);
      expect(done.ended).toBe(true);
      expect((await xp("an")) - before).toBe(30);
      expect(
        (await service.getContestRace("cpp"))!.racers.find((item) => !item.bot),
      ).toMatchObject({ xp: 30 });
    });

    it("races again for a better time without paying XP twice", async () => {
      as("an");
      await service.launch("cpp");
      const before = await xp("an");
      expect((await finish("cpp", ["an"])).ended).toBe(true);
      expect((await xp("an")) - before).toBe(0);
      // Hủy rồi đăng ký lại cũng không nhận XP lần nữa, kỷ lục vẫn còn.
      await service.leave("cpp");
      expect((await service.getRaceContest("cpp")).best).not.toBeNull();
      await service.register("cpp", { size: 1 });
      await service.launch("cpp");
      await finish("cpp", ["an"]);
      expect((await xp("an")) - before).toBe(0);
    });

    it("invites teammates by email, respects the size and shares one boat", async () => {
      as("binh");
      await expect(
        service.register("python", { size: 2, name: "  " }),
      ).rejects.toThrow("Tên đội");
      await service.register("python", { size: 2, name: "Hải Âu" });
      await expect(service.invite("python", mail("thay"))).rejects.toThrow(
        "Không có tài khoản học viên",
      );
      await expect(service.invite("python", mail("binh"))).rejects.toThrow(
        "email của bạn",
      );
      await service.invite("python", mail("chi").toUpperCase());
      await service.invite("python", mail("dung"));
      as("chi");
      const { invites } = await service.getRaceContest("python");
      expect(invites).toMatchObject([
        { name: "Hải Âu", from: "binh", size: 2 },
      ]);
      expect(await db.notification.count({ where: { userId: id.chi } })).toBe(
        1,
      );
      // Hai bạn cùng đồng ý vào chỗ trống cuối: chỉ một người vào được.
      const { entryId } = invites[0];
      await service.reply("python", entryId, true);
      as("dung");
      await expect(service.reply("python", entryId, true)).rejects.toThrow(
        "đủ người",
      );
      as("chi");
      await expect(service.invite("python", mail("dung"))).rejects.toThrow(
        "đội trưởng",
      );
      await service.launch("python");
      const before = [await xp("binh"), await xp("chi")];
      const done = await finish("python", ["binh", "chi"]);
      expect(done.ended).toBe(true);
      expect([
        (await xp("binh")) - before[0],
        (await xp("chi")) - before[1],
      ]).toEqual([30, 30]);
      as("binh");
      const view = await service.getRaceContest("python");
      expect(view.board.find((item) => item.mine)).toMatchObject({
        name: "Hải Âu",
      });
      // Đội trưởng rời thì bạn còn lại lên thay.
      await service.leave("python");
      as("chi");
      expect((await service.getRaceContest("python")).entry).toMatchObject({
        captain: true,
      });
    });

    it("keeps other students and teachers out of the race", async () => {
      as("dung");
      expect(await service.getContestRace("cpp")).toBeNull();
      await expect(
        service.actContestRace("cpp", {
          op: "answer",
          raceId: raceIds[0],
          index: 0,
          answer: 0,
        }),
      ).rejects.toThrow();
      await service.register("cpp", { size: 1 });
      await expect(
        service.actContestRace("cpp", {
          op: "answer",
          raceId: raceIds[0],
          index: 0,
          answer: 0,
        }),
      ).rejects.toThrow();
      await expect(service.getRaceContest("khong-co")).rejects.toThrow(
        "Không tìm thấy",
      );
      as("thay");
      await expect(service.register("cpp", { size: 1 })).rejects.toThrow();
      expect((await service.getRaceContest("cpp")).entry).toBeNull();
    });
  },
);
