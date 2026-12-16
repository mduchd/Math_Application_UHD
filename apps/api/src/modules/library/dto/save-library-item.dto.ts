import { Transform, Type } from 'class-transformer';
import { MATH_LIBRARY_SUBJECTS } from '@kid-elearning/types';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsDefined, IsIn, IsInt, IsString, Matches, Max, MaxLength, Min, ValidateNested } from 'class-validator';

export class LibraryQuestionDto {
  @IsString() @Matches(/\S/) @MaxLength(1000)
  prompt: string;

  @IsArray() @ArrayMinSize(2) @ArrayMaxSize(4)
  @IsString({ each: true }) @Matches(/\S/, { each: true }) @MaxLength(300, { each: true })
  options: string[];

  @IsInt() @Min(0) @Max(3)
  correctIndex: number;

  @IsString() @MaxLength(1000)
  explanation: string;
}

export class LibraryContentDto {
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(20)
  @ValidateNested({ each: true }) @Type(() => LibraryQuestionDto)
  questions: LibraryQuestionDto[];
}

export class SaveLibraryItemDto {
  @IsString() @Matches(/\S/) @MaxLength(150)
  title: string;

  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsIn(MATH_LIBRARY_SUBJECTS, { message: 'Thư viện chỉ hỗ trợ bài tập Toán.' })
  subject: string;

  @IsIn(['PUBLIC', 'PRIVATE'])
  visibility: 'PUBLIC' | 'PRIVATE';

  @IsIn(['EXERCISE'])
  itemType: 'EXERCISE';

  @IsDefined() @ValidateNested() @Type(() => LibraryContentDto)
  content: LibraryContentDto;
}
