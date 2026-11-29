-- AlterEnum
ALTER TYPE "XpSource" ADD VALUE IF NOT EXISTS 'CLASS_RACE';

-- CreateTable
CREATE TABLE "ClassRace" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "questions" JSONB NOT NULL,
    "minutes" INTEGER NOT NULL,
    "teamSize" INTEGER NOT NULL DEFAULT 1,
    "bots" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "endedAt" TIMESTAMP(3),

    CONSTRAINT "ClassRace_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClassRaceTeam" (
    "id" TEXT NOT NULL,
    "raceId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "captainId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "current" INTEGER NOT NULL DEFAULT 0,
    "distance" INTEGER NOT NULL DEFAULT 0,
    "streak" INTEGER NOT NULL DEFAULT 0,
    "misses" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "lockedUntil" TIMESTAMP(3),
    "movedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "lastUserId" TEXT,

    CONSTRAINT "ClassRaceTeam_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClassRacer" (
    "raceId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "xp" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ClassRacer_pkey" PRIMARY KEY ("raceId","userId")
);

-- CreateTable
CREATE TABLE "ClassRaceInvite" (
    "teamId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClassRaceInvite_pkey" PRIMARY KEY ("teamId","userId")
);

-- CreateIndex
CREATE INDEX "ClassRace_sessionId_createdAt_idx" ON "ClassRace"("sessionId", "createdAt");

-- CreateIndex
CREATE INDEX "ClassRaceTeam_raceId_idx" ON "ClassRaceTeam"("raceId");

-- CreateIndex
CREATE INDEX "ClassRacer_userId_idx" ON "ClassRacer"("userId");

-- CreateIndex
CREATE INDEX "ClassRacer_teamId_idx" ON "ClassRacer"("teamId");

-- CreateIndex
CREATE INDEX "ClassRaceInvite_userId_idx" ON "ClassRaceInvite"("userId");

-- AddForeignKey
ALTER TABLE "ClassRace" ADD CONSTRAINT "ClassRace_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "ClassSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassRaceTeam" ADD CONSTRAINT "ClassRaceTeam_raceId_fkey" FOREIGN KEY ("raceId") REFERENCES "ClassRace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassRacer" ADD CONSTRAINT "ClassRacer_raceId_fkey" FOREIGN KEY ("raceId") REFERENCES "ClassRace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassRacer" ADD CONSTRAINT "ClassRacer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassRacer" ADD CONSTRAINT "ClassRacer_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "ClassRaceTeam"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassRaceInvite" ADD CONSTRAINT "ClassRaceInvite_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "ClassRaceTeam"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassRaceInvite" ADD CONSTRAINT "ClassRaceInvite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Mỗi buổi học chỉ có một cuộc đua chưa kết thúc.
CREATE UNIQUE INDEX "ClassRace_one_open_per_session" ON "ClassRace"("sessionId") WHERE "endedAt" IS NULL;
