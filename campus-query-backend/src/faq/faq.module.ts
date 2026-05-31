import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FAQ, FAQSchema } from './faq.schema';
import { Answer, AnswerSchema } from '../answer/answer.schema';
import { FaqService } from './faq.service';
import { FaqController } from './faq.controller';
import { AiService } from './ai.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: FAQ.name, schema: FAQSchema },
      { name: Answer.name, schema: AnswerSchema },
    ]),
  ],
  controllers: [FaqController],
  providers: [FaqService, AiService],
  exports: [FaqService],
})
export class FaqModule {}
