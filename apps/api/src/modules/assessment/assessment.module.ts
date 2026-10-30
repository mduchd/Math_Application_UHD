import { Module } from '@nestjs/common';
import { AssessmentController } from './assessment.controller';
import { AssessmentService } from './assessment.service';
import { AIPlannerService } from '../ai-planner/ai-planner.service';
import { AssessmentHistoryService } from './assessment-history.service';

@Module({
  controllers: [AssessmentController],
  providers: [AssessmentService, AIPlannerService, AssessmentHistoryService],
  exports: [AssessmentService],
})
export class AssessmentModule {}
