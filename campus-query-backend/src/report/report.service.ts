import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Report, ReportDocument } from './report.schema';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportStatusDto } from './dto/update-report-status.dto';

@Injectable()
export class ReportService {
  constructor(
    @InjectModel(Report.name) private reportModel: Model<ReportDocument>,
  ) {}

  async create(dto: CreateReportDto, userId: string) {
    if (!Types.ObjectId.isValid(dto.targetId)) {
      throw new BadRequestException('Invalid target ID');
    }

    const report = new this.reportModel({
      targetType: dto.targetType,
      targetId: new Types.ObjectId(dto.targetId),
      reason: dto.reason,
      reportedBy: new Types.ObjectId(userId),
    });

    return report.save();
  }

  async findAll(status?: string) {
    const filter: Record<string, any> = {};
    if (status) filter.status = status;

    return this.reportModel
      .find(filter)
      .populate('reportedBy', '-password')
      .sort({ createdAt: -1 });
  }

  async updateStatus(reportId: string, dto: UpdateReportStatusDto) {
    if (!Types.ObjectId.isValid(reportId)) {
      throw new BadRequestException('Invalid report ID');
    }

    const report = await this.reportModel
      .findByIdAndUpdate(
        reportId,
        { status: dto.status },
        { new: true },
      )
      .populate('reportedBy', '-password');

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    return report;
  }
}
