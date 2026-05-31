import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller()
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Post('answers/:answerId/comments')
  @UseGuards(JwtAuthGuard)
  async create(
    @Param('answerId') answerId: string,
    @Body() dto: CreateCommentDto,
    @CurrentUser('_id') userId: string,
  ) {
    return this.commentService.create(answerId, dto, userId);
  }

  @Get('answers/:answerId/comments')
  async findByAnswer(@Param('answerId') answerId: string) {
    return this.commentService.findByAnswer(answerId);
  }
}
