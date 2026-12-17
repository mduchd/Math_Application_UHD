import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { AssessmentService } from './assessment.service';
import { AIPlannerService } from '../ai-planner/ai-planner.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SubmitAssessmentDto } from './dto/submit-assessment.dto';
import { AssessmentHistoryService } from './assessment-history.service';

@Controller('assessment')
export class AssessmentController {
  constructor(
    private readonly assessmentService: AssessmentService,
    private readonly aiPlannerService: AIPlannerService,
    private readonly historyService: AssessmentHistoryService,
  ) {}

  @Get('questions')
  getQuestions() {
    return this.assessmentService.getDiagnosticQuestions();
  }

  @Get('history')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('STUDENT')
  getHistory(@CurrentUser('id') studentId: string) {
    return this.historyService.getHistory(studentId);
  }

  @Post('submit')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('STUDENT')
  async submitAssessment(
    @CurrentUser('id') studentId: string,
    @Body() body: SubmitAssessmentDto,
  ) {
    const gradeResult = await this.assessmentService.gradeAssessment({
      studentId,
      answers: body.answers,
      testId: body.testId,
    });
    const student = await this.assessmentService.getStudentInfo(studentId);
    const learningPlan = await this.aiPlannerService.generateLearningPlan(
      studentId,
      gradeResult.id,
      gradeResult.proficiencyLevel,
      gradeResult.score,
      gradeResult.review,
      student || undefined,
    );

    return {
      gradeResult,
      learningPlan,
    };
  }
}
