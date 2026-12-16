import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import {
  findGameMap,
  getGameGate,
  GameAttempt,
  GameCompletionResult,
  GameDifficulty,
  GameProgress,
} from '@kid-elearning/types';
import { prisma } from '../../database/prisma';
import { GamificationService } from '../gamification/gamification.service';

@Injectable()
export class GamesService {
  constructor(private readonly gamification: GamificationService) {}
  async list(userId: string): Promise<GameProgress[]> {
    const rows = await prisma.gameProgress.findMany({
      where: { userId },
      orderBy: { mapId: 'asc' },
    });
    return rows
      .filter((row) => findGameMap(row.mapId))
      .map((row) => ({
        mapId: findGameMap(row.mapId)!.id,
        completedGate: row.completedGate,
        updatedAt: row.updatedAt.toISOString(),
      }));
  }

  async history(userId: string): Promise<GameAttempt[]> {
    const rows = await prisma.gameAttempt.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
      take: 100,
    });
    return rows.flatMap((row) => {
      const map = findGameMap(row.mapId);
      if (!map || !['BASIC', 'APPLIED', 'ADVANCED'].includes(row.difficulty)) return [];
      const missedIndexes = Array.isArray(row.missedIndexes)
        ? row.missedIndexes.filter(
            (value): value is number =>
              typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 2,
          )
        : [];
      return [
        {
          id: row.id,
          mapId: map.id,
          gateId: row.gateId,
          difficulty: row.difficulty as GameDifficulty,
          missedIndexes,
          completedAt: row.completedAt.toISOString(),
        },
      ];
    });
  }

  async complete(
    userId: string,
    mapId: string,
    gateId: number,
    answers: string[],
    difficulty: GameDifficulty = 'BASIC',
    missedIndexes: number[] = [],
    attemptId?: string,
  ): Promise<GameCompletionResult> {
    const map = findGameMap(mapId);
    const gate = map ? getGameGate(map.id, gateId, difficulty) : undefined;
    if (!map || !gate) throw new BadRequestException('Không tìm thấy cửa chơi.');
    if (
      answers.length !== gate.questions.length ||
      gate.questions.some((q, index) => answers[index] !== q.answer)
    ) {
      throw new BadRequestException('Một số đáp án chưa đúng. Bạn hãy thử lại nhé.');
    }
    const result = await prisma.$transaction(async (tx) => {
      const existing = attemptId
        ? await tx.gameAttempt.findUnique({ where: { id: attemptId } })
        : null;
      if (
        existing &&
        (existing.userId !== userId ||
          existing.mapId !== mapId ||
          existing.gateId !== gateId ||
          existing.difficulty !== difficulty)
      )
        throw new ForbiddenException('Lượt chơi không hợp lệ.');
      const progress = await tx.gameProgress.upsert({
        where: { userId_mapId: { userId, mapId } },
        create: { userId, mapId, completedGate: 0 },
        update: {},
      });
      if (gateId > progress.completedGate + 1)
        throw new ForbiddenException('Hãy hoàn thành cửa trước nhé.');
      // Chỉ request thực sự chuyển được cửa sang "đã xong" mới được cộng thưởng;
      // `progress` đọc ở trên có thể đã cũ nếu một request khác chạy cùng lúc.
      let isNewGate = false;
      if (gateId > progress.completedGate) {
        const { count } = await tx.gameProgress.updateMany({
          where: { userId, mapId, completedGate: gateId - 1 },
          data: { completedGate: gateId },
        });
        isNewGate = count === 1;
      }
      if (!existing) {
        const { count } = await tx.gameAttempt.createMany({
          data: [{ id: attemptId, userId, mapId, gateId, difficulty, missedIndexes }],
          skipDuplicates: true,
        });
        if (count === 0) {
          const duplicate = attemptId
            ? await tx.gameAttempt.findUnique({ where: { id: attemptId } })
            : null;
          if (
            !duplicate ||
            duplicate.userId !== userId ||
            duplicate.mapId !== mapId ||
            duplicate.gateId !== gateId ||
            duplicate.difficulty !== difficulty
          )
            throw new ForbiddenException('Lượt chơi không hợp lệ.');
        }
      }
      const saved = await tx.gameProgress.findUniqueOrThrow({
        where: { userId_mapId: { userId, mapId } },
      });
      const award = isNewGate
        ? await this.gamification.rewardCompletedGateInTransaction(tx, userId, {
            difficulty,
            missedIndexes,
            completedMap: gateId === map.gates.length,
          })
        : null;
      return {
        progress: {
          mapId: map.id,
          completedGate: saved.completedGate,
          updatedAt: saved.updatedAt.toISOString(),
        },
        award,
      };
    });
    return result;
  }
}
