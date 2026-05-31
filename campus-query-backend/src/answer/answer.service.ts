import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Answer, AnswerDocument } from './answer.schema';
import { FAQ, FaqDocument } from '../faq/faq.schema';
import { CreateAnswerDto } from './dto/create-answer.dto';
import { UpdateAnswerDto } from './dto/update-answer.dto';
import { FaqService } from '../faq/faq.service';
import { UserService } from '../user/user.service';

@Injectable()
export class AnswerService {
  constructor(
    @InjectModel(Answer.name) private answerModel: Model<AnswerDocument>,
    @InjectModel(FAQ.name) private faqModel: Model<FaqDocument>,
    private readonly faqService: FaqService,
    private readonly userService: UserService,
  ) {}

  async create(faqId: string, dto: CreateAnswerDto, userId: string) {
    const faq = await this.faqService.findById(faqId);

    const answer = new this.answerModel({
      faqId: new Types.ObjectId(faqId),
      answerText: dto.answerText,
      author: new Types.ObjectId(userId),
      isAnonymous: dto.isAnonymous ?? false,
    });

    await answer.save();

    await faq.updateOne({ $inc: { answerCount: 1 } });

    return answer.populate('author', '-password');
  }

  async findByFaq(faqId: string) {
    if (!Types.ObjectId.isValid(faqId)) {
      throw new BadRequestException('Invalid FAQ ID');
    }

    return this.answerModel
      .find({ faqId: new Types.ObjectId(faqId) })
      .populate('author', '-password')
      .sort({ createdAt: -1 });
  }

  async acceptAnswer(answerId: string, userId: string, userRole: string) {
    if (!Types.ObjectId.isValid(answerId)) {
      throw new BadRequestException('Invalid answer ID');
    }

    const answer = await this.answerModel.findById(answerId);
    if (!answer) {
      throw new NotFoundException('Answer not found');
    }

    const faq = await this.faqService.findById(answer.faqId.toString());

    if (
      faq.author._id.toString() !== userId &&
      userRole !== 'admin' &&
      userRole !== 'moderator'
    ) {
      throw new ForbiddenException(
        'Only the FAQ author or an admin can accept an answer',
      );
    }

    if (answer.isAccepted) {
      throw new BadRequestException('Answer is already accepted');
    }

    answer.isAccepted = true;
    await answer.save();

    await this.faqService.markAccepted(faq._id.toString(), answerId);

    const answerAuthorId = answer.author.toString();
    await this.userService.updateReputation(answerAuthorId, 10);

    return answer.populate('author', '-password');
  }

  async toggleUpvote(answerId: string, userId: string) {
    const answer = await this.answerModel.findById(answerId);
    if (!answer) {
      throw new NotFoundException('Answer not found');
    }

    if (answer.author.toString() === userId) {
      throw new ForbiddenException('You cannot vote on your own answer');
    }

    const userObjectId = new Types.ObjectId(userId);
    const hasUpvoted = answer.upvotes.some((id) => id.equals(userObjectId));
    const hasDownvoted = answer.downvotes.some((id) =>
      id.equals(userObjectId),
    );

    if (hasUpvoted) {
      answer.upvotes = answer.upvotes.filter((id) => !id.equals(userObjectId));
    } else {
      if (hasDownvoted) {
        answer.downvotes = answer.downvotes.filter(
          (id) => !id.equals(userObjectId),
        );
      }
      answer.upvotes.push(userObjectId);
    }

    await answer.save();
    return { upvotes: answer.upvotes.length, downvotes: answer.downvotes.length };
  }

  async toggleDownvote(answerId: string, userId: string) {
    const answer = await this.answerModel.findById(answerId);
    if (!answer) {
      throw new NotFoundException('Answer not found');
    }

    if (answer.author.toString() === userId) {
      throw new ForbiddenException('You cannot vote on your own answer');
    }

    const userObjectId = new Types.ObjectId(userId);
    const hasDownvoted = answer.downvotes.some((id) =>
      id.equals(userObjectId),
    );
    const hasUpvoted = answer.upvotes.some((id) => id.equals(userObjectId));

    if (hasDownvoted) {
      answer.downvotes = answer.downvotes.filter(
        (id) => !id.equals(userObjectId),
      );
    } else {
      if (hasUpvoted) {
        answer.upvotes = answer.upvotes.filter((id) => !id.equals(userObjectId));
      }
      answer.downvotes.push(userObjectId);
    }

    await answer.save();
    return { upvotes: answer.upvotes.length, downvotes: answer.downvotes.length };
  }

  async update(answerId: string, dto: UpdateAnswerDto, userId: string, userRole: string) {
    const answer = await this.answerModel.findById(answerId);
    if (!answer) throw new NotFoundException('Answer not found');
    if (answer.author.toString() !== userId && userRole !== 'admin' && userRole !== 'moderator') {
      throw new ForbiddenException('You can only edit your own answer');
    }

    answer.answerText = dto.answerText;
    await answer.save();
    return answer.populate('author', '-password');
  }

  async delete(answerId: string, userId: string, userRole: string) {
    const answer = await this.answerModel.findById(answerId);
    if (!answer) throw new NotFoundException('Answer not found');
    if (answer.author.toString() !== userId && userRole !== 'admin' && userRole !== 'moderator') {
      throw new ForbiddenException('You can only delete your own answer');
    }

    const faqId = answer.faqId;
    await this.answerModel.findByIdAndDelete(answerId);
    await this.faqModel.findByIdAndUpdate(faqId, { $inc: { answerCount: -1 } });
    return { deleted: true };
  }

  async findByUser(userId: string) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    return this.answerModel
      .find({ author: new Types.ObjectId(userId) })
      .populate('author', '-password')
      .populate({
        path: 'faqId',
        select: 'title category',
      })
      .sort({ createdAt: -1 });
  }
}
