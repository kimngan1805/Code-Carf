-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE 'CONTEST_STAGE_RESULT';

-- AlterTable
ALTER TABLE "ContestStage" ADD COLUMN     "advanceTop" INTEGER,
ADD COLUMN     "closesAt" TIMESTAMP(3),
ADD COLUMN     "finalizedAt" TIMESTAMP(3),
ADD COLUMN     "opensAt" TIMESTAMP(3),
ADD COLUMN     "round" TEXT NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE "ContestStageResult" (
    "stageId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "timeMs" INTEGER,
    "rank" INTEGER NOT NULL,
    "entered" BOOLEAN NOT NULL,
    "advanced" BOOLEAN NOT NULL,

    CONSTRAINT "ContestStageResult_pkey" PRIMARY KEY ("stageId","userId")
);

-- CreateIndex
CREATE INDEX "ContestStageResult_stageId_rank_idx" ON "ContestStageResult"("stageId", "rank");

-- CreateIndex
CREATE INDEX "ContestStageResult_userId_idx" ON "ContestStageResult"("userId");

-- AddForeignKey
ALTER TABLE "ContestStageResult" ADD CONSTRAINT "ContestStageResult_stageId_fkey" FOREIGN KEY ("stageId") REFERENCES "ContestStage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContestStageResult" ADD CONSTRAINT "ContestStageResult_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

