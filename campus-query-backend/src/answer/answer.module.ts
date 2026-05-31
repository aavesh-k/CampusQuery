import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Answer, AnswerSchema } from './answer.schema';
import { FAQ, FAQSchema } from '../faq/faq.schema';
import { AnswerService } from './answer.service';
import { AnswerController } from './answer.controller';
import { FaqModule } from '../faq/faq.module';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Answer.name, schema: AnswerSchema },
      { name: FAQ.name, schema: FAQSchema },
    ]),
    FaqModule,
    UserModule,
  ],
  controllers: [AnswerController],
  providers: [AnswerService],
  exports: [AnswerService],
})
export class AnswerModule {}
