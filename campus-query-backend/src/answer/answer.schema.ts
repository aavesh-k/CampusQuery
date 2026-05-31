import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AnswerDocument = Answer & Document;

@Schema({ timestamps: true })
export class Answer {
  @Prop({ type: Types.ObjectId, ref: 'FAQ', required: true, index: true })
  faqId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  answerText: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  author: Types.ObjectId;

  @Prop({ default: false })
  isAnonymous: boolean;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  upvotes: Types.ObjectId[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  downvotes: Types.ObjectId[];

  @Prop({ default: false })
  isAccepted: boolean;

  @Prop({ default: false })
  isVerified: boolean;
}

export const AnswerSchema = SchemaFactory.createForClass(Answer);
