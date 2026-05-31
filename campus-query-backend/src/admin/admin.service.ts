import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FAQ, FaqDocument } from '../faq/faq.schema';
import { Answer, AnswerDocument } from '../answer/answer.schema';
import { User, UserDocument } from '../user/user.schema';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(FAQ.name) private faqModel: Model<FaqDocument>,
    @InjectModel(Answer.name) private answerModel: Model<AnswerDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async getStats() {
    const [totalFaqs, totalAnswers, unansweredCount, totalUsers, categoryStats] = await Promise.all([
      this.faqModel.countDocuments(),
      this.answerModel.countDocuments(),
      this.faqModel.countDocuments({ answerCount: 0 }),
      this.userModel.countDocuments(),
      this.faqModel.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
    ]);

    return {
      totalFaqs,
      totalAnswers,
      unansweredCount,
      totalUsers,
      topCategories: categoryStats.map((c) => ({ category: c._id, count: c.count })),
    };
  }
}
