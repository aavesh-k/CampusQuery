import { IsString, IsOptional, IsBoolean, MinLength, MaxLength } from 'class-validator';

export class CreateAnswerDto {
  @IsString()
  @MinLength(10)
  @MaxLength(10000)
  answerText: string;

  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean;
}
