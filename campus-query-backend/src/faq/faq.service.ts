import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { FAQ, FaqDocument } from './faq.schema';
import { Answer, AnswerDocument } from '../answer/answer.schema';
import { CreateFaqDto } from './dto/create-faq.dto';
import { UpdateFaqDto } from './dto/update-faq.dto';
import { QueryFaqDto } from './dto/query-faq.dto';

@Injectable()
export class FaqService {
  constructor(
    @InjectModel(FAQ.name) private faqModel: Model<FaqDocument>,
    @InjectModel(Answer.name) private answerModel: Model<AnswerDocument>,
  ) {}

  async create(dto: CreateFaqDto, userId: string) {
    const faq = new this.faqModel({
      title: dto.title,
      description: dto.description,
      category: dto.category,
      subject: dto.subject,
      branch: dto.branch,
      semester: dto.semester,
      tags: dto.tags || [],
      author: new Types.ObjectId(userId),
      isAnonymous: dto.isAnonymous ?? false,
    });
    await faq.save();

    return faq.populate('author', '-password');
  }

  async findAll(queryDto: QueryFaqDto) {
    const {
      search,
      category,
      subject,
      branch,
      semester,
      tags,
      page = 1,
      limit = 10,
      sort = 'latest',
    } = queryDto;

    const skip = (page - 1) * limit;
    const matchStage: Record<string, any> = {};

    if (category) matchStage.category = category;
    if (subject) matchStage.subject = subject;
    if (branch) matchStage.branch = branch;
    if (semester) matchStage.semester = semester;
    if (tags && tags.length > 0) matchStage.tags = { $in: tags };
    if (sort === 'unanswered') matchStage.answerCount = 0;

    const pipeline: any[] = [];

    if (search) {
      pipeline.push({ $match: { $text: { $search: search }, ...matchStage } });
      pipeline.push({
        $addFields: { relevanceScore: { $meta: 'textScore' } },
      });
    } else {
      pipeline.push({ $match: matchStage });
    }

    pipeline.push({
      $addFields: {
        upvoteCount: { $size: { $ifNull: ['$upvotes', []] } },
      },
    });

    let sortObj: Record<string, any>;
    switch (sort) {
      case 'most_answered':
        sortObj = { answerCount: -1, createdAt: -1 };
        break;
      case 'most_upvoted':
        sortObj = { upvoteCount: -1, createdAt: -1 };
        break;
      case 'unanswered':
        sortObj = { createdAt: -1 };
        break;
      default:
        sortObj = search ? { relevanceScore: -1 } : { createdAt: -1 };
    }

    pipeline.push({ $sort: sortObj });

    const countPipeline = [...pipeline, { $count: 'total' }];
    pipeline.push({ $skip: skip }, { $limit: limit });

    pipeline.push(
      {
        $lookup: {
          from: 'users',
          localField: 'author',
          foreignField: '_id',
          as: 'author',
        },
      },
      { $unwind: { path: '$author', preserveNullAndEmptyArrays: true } },
      { $project: { 'author.password': 0, 'author.__v': 0, __v: 0 } },
    );

    const [results, countResult] = await Promise.all([
      this.faqModel.aggregate(pipeline),
      this.faqModel.aggregate(countPipeline),
    ]);

    const total = countResult.length > 0 ? countResult[0].total : 0;

    return {
      data: results,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findByUser(userId: string, pagination: { page: number; limit: number }) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.faqModel
        .find({ author: new Types.ObjectId(userId) })
        .populate('author', '-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      this.faqModel.countDocuments({ author: new Types.ObjectId(userId) }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findSimilar(query: string) {
    if (!query || query.trim().length === 0) {
      return [];
    }

    const results = await this.faqModel.aggregate([
      { $match: { $text: { $search: query } } },
      {
        $addFields: { relevanceScore: { $meta: 'textScore' } },
      },
      { $sort: { relevanceScore: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'users',
          localField: 'author',
          foreignField: '_id',
          as: 'author',
        },
      },
      { $unwind: { path: '$author', preserveNullAndEmptyArrays: true } },
      { $project: { 'author.password': 0, 'author.__v': 0, __v: 0 } },
    ]);

    return results;
  }

  async findById(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid FAQ ID');
    }

    const faq = await this.faqModel.findById(id).populate('author', '-password');
    if (!faq) {
      throw new NotFoundException('FAQ not found');
    }

    return faq;
  }

  async incrementView(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid FAQ ID');
    }
    await this.faqModel.findByIdAndUpdate(id, { $inc: { views: 1 } });
  }

  async update(id: string, dto: UpdateFaqDto, userId: string, userRole: string) {
    const faq = await this.faqModel.findById(id);
    if (!faq) throw new NotFoundException('FAQ not found');
    if (faq.author.toString() !== userId && userRole !== 'admin' && userRole !== 'moderator') {
      throw new ForbiddenException('You can only edit your own FAQ');
    }

    const updates: Record<string, any> = {};
    if (dto.title !== undefined) updates.title = dto.title;
    if (dto.description !== undefined) updates.description = dto.description;
    if (dto.category !== undefined) updates.category = dto.category;
    if (dto.subject !== undefined) updates.subject = dto.subject;
    if (dto.branch !== undefined) updates.branch = dto.branch;
    if (dto.semester !== undefined) updates.semester = dto.semester;
    if (dto.tags !== undefined) updates.tags = dto.tags;
    if (dto.isAnonymous !== undefined) updates.isAnonymous = dto.isAnonymous;

    return this.faqModel
      .findByIdAndUpdate(id, { $set: updates }, { new: true })
      .populate('author', '-password');
  }

  async delete(id: string, userId: string, userRole: string) {
    const faq = await this.faqModel.findById(id);
    if (!faq) throw new NotFoundException('FAQ not found');
    if (faq.author.toString() !== userId && userRole !== 'admin' && userRole !== 'moderator') {
      throw new ForbiddenException('You can only delete your own FAQ');
    }

    await this.answerModel.deleteMany({ faqId: new Types.ObjectId(id) });
    await this.faqModel.findByIdAndDelete(id);
    return { deleted: true };
  }

  async markAccepted(faqId: string, answerId: string) {
    if (!Types.ObjectId.isValid(faqId)) {
      throw new BadRequestException('Invalid FAQ ID');
    }

    const faq = await this.faqModel.findByIdAndUpdate(
      faqId,
      {
        status: 'answered',
        acceptedAnswer: new Types.ObjectId(answerId),
      },
      { new: true },
    );

    if (!faq) {
      throw new NotFoundException('FAQ not found');
    }

    return faq;
  }

  async toggleUpvote(faqId: string, userId: string) {
    const faq = await this.faqModel.findById(faqId);
    if (!faq) {
      throw new NotFoundException('FAQ not found');
    }

    if (faq.author.toString() === userId) {
      throw new ForbiddenException('You cannot vote on your own FAQ');
    }

    const userObjectId = new Types.ObjectId(userId);
    const hasUpvoted = faq.upvotes.some((id) => id.equals(userObjectId));
    const hasDownvoted = faq.downvotes.some((id) => id.equals(userObjectId));

    if (hasUpvoted) {
      faq.upvotes = faq.upvotes.filter((id) => !id.equals(userObjectId));
    } else {
      if (hasDownvoted) {
        faq.downvotes = faq.downvotes.filter((id) => !id.equals(userObjectId));
      }
      faq.upvotes.push(userObjectId);
    }

    await faq.save();
    return { upvotes: faq.upvotes.length, downvotes: faq.downvotes.length };
  }

  async toggleDownvote(faqId: string, userId: string) {
    const faq = await this.faqModel.findById(faqId);
    if (!faq) {
      throw new NotFoundException('FAQ not found');
    }

    if (faq.author.toString() === userId) {
      throw new ForbiddenException('You cannot vote on your own FAQ');
    }

    const userObjectId = new Types.ObjectId(userId);
    const hasDownvoted = faq.downvotes.some((id) => id.equals(userObjectId));
    const hasUpvoted = faq.upvotes.some((id) => id.equals(userObjectId));

    if (hasDownvoted) {
      faq.downvotes = faq.downvotes.filter((id) => !id.equals(userObjectId));
    } else {
      if (hasUpvoted) {
        faq.upvotes = faq.upvotes.filter((id) => !id.equals(userObjectId));
      }
      faq.downvotes.push(userObjectId);
    }

    await faq.save();
    return { upvotes: faq.upvotes.length, downvotes: faq.downvotes.length };
  }
}
