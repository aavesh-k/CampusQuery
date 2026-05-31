import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ReportDocument = Report & Document;

export const REPORT_TARGET_TYPES = ['faq', 'answer', 'comment'] as const;
export const REPORT_STATUSES = ['pending', 'reviewed', 'dismissed', 'resolved'] as const;

@Schema({ timestamps: true })
export class Report {
  @Prop({ required: true, enum: REPORT_TARGET_TYPES })
  targetType: string;

  @Prop({ type: Types.ObjectId, required: true })
  targetId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  reason: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  reportedBy: Types.ObjectId;

  @Prop({ enum: REPORT_STATUSES, default: 'pending' })
  status: string;
}

export const ReportSchema = SchemaFactory.createForClass(Report);

ReportSchema.index({ status: 1, createdAt: -1 });
