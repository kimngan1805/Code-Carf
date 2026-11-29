-- AlterTable
ALTER TABLE "ClassRace" ADD COLUMN     "contest" TEXT,
ADD COLUMN     "entryId" TEXT,
ALTER COLUMN "sessionId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "RaceEntry" (
    "id" TEXT NOT NULL,
    "contest" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "size" INTEGER NOT NULL DEFAULT 1,
    "captainId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RaceEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RaceEntryMember" (
    "contest" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "entryId" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RaceEntryMember_pkey" PRIMARY KEY ("contest","userId")
);

-- CreateTable
CREATE TABLE "RaceEntryInvite" (
    "entryId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RaceEntryInvite_pkey" PRIMARY KEY ("entryId","userId")
);

-- CreateIndex
CREATE INDEX "RaceEntry_contest_idx" ON "RaceEntry"("contest");

-- CreateIndex
CREATE INDEX "RaceEntryMember_entryId_idx" ON "RaceEntryMember"("entryId");

-- CreateIndex
CREATE INDEX "RaceEntryMember_userId_idx" ON "RaceEntryMember"("userId");

-- CreateIndex
CREATE INDEX "RaceEntryInvite_userId_idx" ON "RaceEntryInvite"("userId");

-- CreateIndex
CREATE INDEX "ClassRace_entryId_createdAt_idx" ON "ClassRace"("entryId", "createdAt");

-- CreateIndex
CREATE INDEX "ClassRace_contest_idx" ON "ClassRace"("contest");

-- AddForeignKey
ALTER TABLE "ClassRace" ADD CONSTRAINT "ClassRace_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "RaceEntry"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RaceEntryMember" ADD CONSTRAINT "RaceEntryMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RaceEntryMember" ADD CONSTRAINT "RaceEntryMember_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "RaceEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RaceEntryInvite" ADD CONSTRAINT "RaceEntryInvite_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "RaceEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RaceEntryInvite" ADD CONSTRAINT "RaceEntryInvite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Mỗi đội chỉ có một cuộc đua chưa kết thúc.
CREATE UNIQUE INDEX "ClassRace_one_open_per_entry" ON "ClassRace"("entryId") WHERE "endedAt" IS NULL;
