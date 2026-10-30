import { Injectable } from '@nestjs/common';
import { GameDifficulty, TeacherStudent, findGameMap } from '@kid-elearning/types';
import { prisma } from '../../database/prisma';

@Injectable()
export class TeacherStudentsService {
  async list(teacherId: string): Promise<TeacherStudent[]> {
    const members = await prisma.classroomMember.findMany({
      where: { status: 'APPROVED', classroom: { teacherId } },
      orderBy: { requestedAt: 'desc' },
      select: {
        studentId: true,
        classroom: { select: { id: true, name: true } },
        student: { select: {
          fullName: true, avatarMascot: true,
          gameProgress: { select: { mapId: true, completedGate: true, updatedAt: true } },
          gameAttempts: { orderBy: { completedAt: 'desc' }, take: 1, select: { id: true, mapId: true, gateId: true, difficulty: true, missedIndexes: true, completedAt: true } },
          testSubmissions: { orderBy: { completedAt: 'desc' }, take: 1,
            select: { score: true, proficiencyLevel: true, completedAt: true } },
        } },
      },
    });
    return members.map((member) => {
      const latest = member.student.testSubmissions[0];
      const lastGame = member.student.gameAttempts[0];
      const lastMap = lastGame && findGameMap(lastGame.mapId);
      return {
        studentId: member.studentId, name: member.student.fullName,
        avatar: member.student.avatarMascot ?? undefined,
        classroomId: member.classroom.id, classroomName: member.classroom.name,
        latestAssessment: latest ? { ...latest, completedAt: latest.completedAt.toISOString() } : null,
        gameProgress: member.student.gameProgress.flatMap((progress) => {
          const map = findGameMap(progress.mapId);
          return map ? [{ mapId: map.id, completedGate: progress.completedGate, updatedAt: progress.updatedAt.toISOString() }] : [];
        }),
        latestGameAttempt: lastGame && lastMap && ['BASIC', 'APPLIED', 'ADVANCED'].includes(lastGame.difficulty) ? {
          id: lastGame.id, mapId: lastMap.id, gateId: lastGame.gateId, difficulty: lastGame.difficulty as GameDifficulty,
          missedIndexes: Array.isArray(lastGame.missedIndexes) ? lastGame.missedIndexes.filter((value): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 2) : [],
          completedAt: lastGame.completedAt.toISOString(),
        } : null,
      };
    });
  }
}
