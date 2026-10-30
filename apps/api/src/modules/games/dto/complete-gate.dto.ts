import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsIn, IsInt, IsString, IsUUID, Max, MaxLength, Min } from 'class-validator';
import { GameDifficulty } from '@kid-elearning/types';
export class CompleteGateDto {
  @IsArray() @ArrayMinSize(3) @ArrayMaxSize(3) @IsString({ each: true }) @MaxLength(200, { each: true })
  answers: string[];
  @IsIn(['BASIC', 'APPLIED', 'ADVANCED'])
  difficulty: GameDifficulty;
  @IsArray() @ArrayMaxSize(3) @ArrayUnique() @IsInt({ each: true }) @Min(0, { each: true }) @Max(2, { each: true })
  missedIndexes: number[];
  @IsUUID()
  attemptId: string;
}
