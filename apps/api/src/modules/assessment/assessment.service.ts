import { Injectable } from '@nestjs/common';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { prisma } from '../../database/prisma';
import { getDiagnosticTest, type DiagnosticTestId, type ProficiencyLevel } from '@kid-elearning/types';

@Injectable()
export class AssessmentService {
  async getStudentInfo(studentId: string) {
    return prisma.user.findUnique({
      where: { id: studentId },
      select: { fullName: true, gradeLevel: true, avatarMascot: true },
    });
  }
  /**
   * Phân loại 3 mức độ dựa theo số điểm bài test
   */
  classifyLevel(score: number): ProficiencyLevel {
    if (score < 50) {
      return 'BASIC'; // Cơ bản
    } else if (score <= 80) {
      return 'APPLIED'; // Vận dụng
    } else {
      return 'ADVANCED'; // Vận dụng cao
    }
  }

  /**
   * Lấy bộ đề test mẫu đánh giá đầu vào cho học sinh tiểu học
   */
  getDiagnosticQuestions(testId: DiagnosticTestId = 'general') {
    return getDiagnosticTest(testId);
  }

  /**
   * Chấm điểm bài làm và sinh kết quả chi tiết
   */
  async gradeAssessment(submissionDto: {
    studentId: string;
    answers: Record<string, string>;
    testId?: DiagnosticTestId;
  }) {
    const questions = this.getDiagnosticQuestions(submissionDto.testId);
    const validAnswers = questions.every((question) =>
      question.options.some((option) => option.id === submissionDto.answers[question.id]),
    );
    if (!validAnswers || Object.keys(submissionDto.answers).length !== questions.length) {
      throw new BadRequestException('Hãy trả lời đầy đủ các câu hỏi trước khi nộp bài.');
    }
    let correctCount = 0;

    const detailedAnswers = questions.map((q) => {
      const selectedOptionId = submissionDto.answers[q.id];
      const isCorrect = selectedOptionId === q.correctOptionId;
      if (isCorrect) correctCount++;

      return {
        questionId: q.id,
        topic: q.topic,
        questionText: q.questionText,
        selectedOptionId,
        selectedOptionText: q.options.find((option) => option.id === selectedOptionId)?.text,
        correctOptionId: q.correctOptionId,
        correctOptionText: q.options.find((option) => option.id === q.correctOptionId)?.text,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const score = Math.round((correctCount / questions.length) * 100);
    const proficiencyLevel = this.classifyLevel(score);

    const student = await prisma.user.findFirst({
      where: { id: submissionDto.studentId, role: 'STUDENT' },
    });
    if (!student) {
      throw new NotFoundException('Không tìm thấy hồ sơ học sinh.');
    }

    const submission = await prisma.testSubmission.create({
      data: {
        studentId: submissionDto.studentId,
        score,
        proficiencyLevel,
        questionsAndAnswers: detailedAnswers,
      },
    });

    return {
      id: submission.id,
      studentId: submissionDto.studentId,
      totalQuestions: questions.length,
      correctCount,
      score,
      proficiencyLevel,
      review: detailedAnswers,
      completedAt: submission.completedAt.toISOString(),
    };
  }
}
