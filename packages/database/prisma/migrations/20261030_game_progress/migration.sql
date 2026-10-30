CREATE TABLE "game_progress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mapId" TEXT NOT NULL,
    "completedGate" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "game_progress_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "game_progress_completedGate_check" CHECK ("completedGate" BETWEEN 0 AND 5)
);
CREATE UNIQUE INDEX "game_progress_userId_mapId_key" ON "game_progress"("userId", "mapId");
ALTER TABLE "game_progress" ADD CONSTRAINT "game_progress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
