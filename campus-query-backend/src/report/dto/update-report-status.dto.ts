import { IsString, IsIn } from 'class-validator';
import { REPORT_STATUSES } from '../report.schema';

export class UpdateReportStatusDto {
  @IsString()
  @IsIn(REPORT_STATUSES.filter((s) => s !== 'pending'))
  status: string;
}
