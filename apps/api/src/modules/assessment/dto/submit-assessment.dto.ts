import { IsIn, IsObject, IsOptional } from 'class-validator';
import { DIAGNOSTIC_TEST_IDS, type DiagnosticTestId } from '@kid-elearning/types';

export class SubmitAssessmentDto {
  @IsObject()
  answers: Record<string, string>;

  /** Bỏ trống thì chấm theo đề chung, để web bản cũ vẫn nộp được. */
  @IsOptional()
  @IsIn(DIAGNOSTIC_TEST_IDS)
  testId?: DiagnosticTestId;
}
