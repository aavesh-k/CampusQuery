import { IsString, IsOptional, MinLength, MaxLength } from 'class-validator';

export class UpdateAnswerDto {
  @IsString()
  @MinLength(10)
  @MaxLength(10000)
  answerText: string;
}
