import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type FaqDocument = FAQ & Document;

export const FAQ_CATEGORIES = [
  'Academics',
  'Exams',
  'Placements',
  'Hostel',
  'Fees',
  'Clubs',
  'Scholarships',
  'Events',
  'General College Queries',
] as const;

export const FAQ_STATUSES = ['open', 'answered', 'closed'] as const;

@Schema({ timestamps: true })
export class FAQ {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, trim: true })
  description: string;

  @Prop({ required: true, enum: FAQ_CATEGORIES })
  category: string;

  @Prop({ trim: true })
  subject: string;

  @Prop({ trim: true })
  branch: string;

  @Prop({ min: 1, max: 8 })
  semester: number;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  author: Types.ObjectId;

  @Prop({ default: false })
  isAnonymous: boolean;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  upvotes: Types.ObjectId[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  downvotes: Types.ObjectId[];

  @Prop({ default: 0 })
  views: number;

  @Prop({ default: 0 })
  answerCount: number;

  @Prop({ enum: FAQ_STATUSES, default: 'open' })
  status: string;

  @Prop({ type: Types.ObjectId, ref: 'Answer' })
  acceptedAnswer: Types.ObjectId;

  @Prop({ trim: true })
  summary: string;
}

export const FAQSchema = SchemaFactory.createForClass(FAQ);

FAQSchema.index({ title: 'text', description: 'text', tags: 'text' });
FAQSchema.index({ category: 1, createdAt: -1 });
FAQSchema.index({ branch: 1, semester: 1 });
FAQSchema.index({ answerCount: -1 });
