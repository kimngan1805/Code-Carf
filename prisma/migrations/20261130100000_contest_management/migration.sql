-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE 'CONTEST_ANNOUNCEMENT';

-- AlterTable
ALTER TABLE "ContestParticipant" ADD COLUMN     "disqualifiedAt" TIMESTAMP(3),
ADD COLUMN     "disqualifiedReason" TEXT;

-- AlterTable
ALTER TABLE "ContestStageResult" ADD COLUMN     "totalScore" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalTimeMs" INTEGER;

-- CreateTable
CREATE TABLE "ContestLog" (
    "id" TEXT NOT NULL,
    "contestId" TEXT NOT NULL,
    "actor" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContestLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ContestLog_contestId_createdAt_idx" ON "ContestLog"("contestId", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "ContestLog" ADD CONSTRAINT "ContestLog_contestId_fkey" FOREIGN KEY ("contestId") REFERENCES "Contest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

