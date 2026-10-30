CREATE TABLE "game_attempts" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "mapId" TEXT NOT NULL,
  "gateId" INTEGER NOT NULL,
  "difficulty" TEXT NOT NULL,
  "missedIndexes" JSONB NOT NULL,
  "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "game_attempts_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "game_attempts_gate_check" CHECK ("gateId" BETWEEN 1 AND 5),
  CONSTRAINT "game_attempts_difficulty_check" CHECK ("difficulty" IN ('BASIC', 'APPLIED', 'ADVANCED'))
);
CREATE INDEX "game_attempts_userId_completedAt_idx" ON "game_attempts"("userId", "completedAt");
ALTER TABLE "game_attempts" ADD CONSTRAINT "game_attempts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
