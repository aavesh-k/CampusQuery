import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CommentDocument = Comment & Document;

@Schema({ timestamps: true })
export class Comment {
  @Prop({ type: Types.ObjectId, ref: 'Answer', required: true, index: true })
  answerId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  text: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  author: Types.ObjectId;
}

export const CommentSchema = SchemaFactory.createForClass(Comment);
