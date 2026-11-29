-- AlterTable
ALTER TABLE "ClassSession" ADD COLUMN     "presentRoomId" TEXT,
ADD COLUMN     "presentStep" INTEGER NOT NULL DEFAULT 0;

-- AddForeignKey
ALTER TABLE "ClassSession" ADD CONSTRAINT "ClassSession_presentRoomId_fkey" FOREIGN KEY ("presentRoomId") REFERENCES "Room"("id") ON DELETE SET NULL ON UPDATE CASCADE;

