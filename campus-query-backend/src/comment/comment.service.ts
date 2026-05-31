import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Comment, CommentDocument } from './comment.schema';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class CommentService {
  constructor(
    @InjectModel(Comment.name) private commentModel: Model<CommentDocument>,
  ) {}

  async create(answerId: string, dto: CreateCommentDto, userId: string) {
    if (!Types.ObjectId.isValid(answerId)) {
      throw new BadRequestException('Invalid answer ID');
    }

    const comment = new this.commentModel({
      answerId: new Types.ObjectId(answerId),
      text: dto.text,
      author: new Types.ObjectId(userId),
    });

    await comment.save();
    return comment.populate('author', '-password');
  }

  async findByAnswer(answerId: string) {
    if (!Types.ObjectId.isValid(answerId)) {
      throw new BadRequestException('Invalid answer ID');
    }

    return this.commentModel
      .find({ answerId: new Types.ObjectId(answerId) })
      .populate('author', '-password')
      .sort({ createdAt: 1 });
  }
}
