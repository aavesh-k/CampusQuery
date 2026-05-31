import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { AnswerService } from './answer.service';
import { CreateAnswerDto } from './dto/create-answer.dto';
import { UpdateAnswerDto } from './dto/update-answer.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller()
export class AnswerController {
  constructor(private readonly answerService: AnswerService) {}

  @Post('faqs/:faqId/answers')
  @UseGuards(JwtAuthGuard)
  async create(
    @Param('faqId') faqId: string,
    @Body() dto: CreateAnswerDto,
    @CurrentUser('_id') userId: string,
  ) {
    return this.answerService.create(faqId, dto, userId);
  }

  @Get('answers/user/:userId')
  async findByUser(@Param('userId') userId: string) {
    return this.answerService.findByUser(userId);
  }

  @Get('faqs/:faqId/answers')
  async findByFaq(@Param('faqId') faqId: string) {
    return this.answerService.findByFaq(faqId);
  }

  @Post('answers/:answerId/accept')
  @UseGuards(JwtAuthGuard)
  async acceptAnswer(
    @Param('answerId') answerId: string,
    @CurrentUser() user: { _id: string; role: string },
  ) {
    return this.answerService.acceptAnswer(answerId, user._id, user.role);
  }

  @Post('answers/:answerId/upvote')
  @UseGuards(JwtAuthGuard)
  async upvote(
    @Param('answerId') answerId: string,
    @CurrentUser('_id') userId: string,
  ) {
    return this.answerService.toggleUpvote(answerId, userId);
  }

  @Post('answers/:answerId/downvote')
  @UseGuards(JwtAuthGuard)
  async downvote(
    @Param('answerId') answerId: string,
    @CurrentUser('_id') userId: string,
  ) {
    return this.answerService.toggleDownvote(answerId, userId);
  }

  @Patch('answers/:answerId')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('answerId') answerId: string,
    @Body() dto: UpdateAnswerDto,
    @CurrentUser() user: { _id: string; role: string },
  ) {
    return this.answerService.update(answerId, dto, user._id, user.role);
  }

  @Delete('answers/:answerId')
  @UseGuards(JwtAuthGuard)
  async delete(
    @Param('answerId') answerId: string,
    @CurrentUser() user: { _id: string; role: string },
  ) {
    return this.answerService.delete(answerId, user._id, user.role);
  }
}
