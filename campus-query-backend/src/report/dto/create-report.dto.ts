import { IsString, IsIn, MinLength, MaxLength } from 'class-validator';
import { REPORT_TARGET_TYPES } from '../report.schema';

export class CreateReportDto {
  @IsString()
  @IsIn(REPORT_TARGET_TYPES)
  targetType: string;

  @IsString()
  targetId: string;

  @IsString()
  @MinLength(10)
  @MaxLength(500)
  reason: string;
}
