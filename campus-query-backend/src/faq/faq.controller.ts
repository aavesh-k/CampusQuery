import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AiService } from './ai.service';
import { FaqService } from './faq.service';
import { CreateFaqDto } from './dto/create-faq.dto';
import { UpdateFaqDto } from './dto/update-faq.dto';
import { QueryFaqDto } from './dto/query-faq.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('faqs')
export class FaqController {
  constructor(
    private readonly faqService: FaqService,
    private readonly aiService: AiService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() dto: CreateFaqDto, @CurrentUser('_id') userId: string) {
    return this.faqService.create(dto, userId);
  }

  @Get()
  async findAll(@Query() queryDto: QueryFaqDto) {
    return this.faqService.findAll(queryDto);
  }

  @Get('similar')
  async findSimilar(@Query('query') query: string) {
    return this.faqService.findSimilar(query);
  }

  @Get('user/:userId')
  async findByUser(@Param('userId') userId: string, @Query('page') page?: number, @Query('limit') limit?: number) {
    return this.faqService.findByUser(userId, { page: page ? +page : 1, limit: limit ? +limit : 10 });
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.faqService.findById(id);
  }

  @Post(':id/view')
  async recordView(@Param('id') id: string) {
    await this.faqService.incrementView(id);
    return { success: true };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateFaqDto,
    @CurrentUser() user: { _id: string; role: string },
  ) {
    return this.faqService.update(id, dto, user._id, user.role);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(
    @Param('id') id: string,
    @CurrentUser() user: { _id: string; role: string },
  ) {
    return this.faqService.delete(id, user._id, user.role);
  }

  @Post(':id/generate-summary')
  @UseGuards(JwtAuthGuard)
  async generateSummary(@Param('id') id: string) {
    return this.aiService.generateSummary(id);
  }

  @Post(':id/upvote')
  @UseGuards(JwtAuthGuard)
  async upvote(
    @Param('id') id: string,
    @CurrentUser('_id') userId: string,
  ) {
    return this.faqService.toggleUpvote(id, userId);
  }

  @Post(':id/downvote')
  @UseGuards(JwtAuthGuard)
  async downvote(
    @Param('id') id: string,
    @CurrentUser('_id') userId: string,
  ) {
    return this.faqService.toggleDownvote(id, userId);
  }
}
