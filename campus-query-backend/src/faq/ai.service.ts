import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Answer, AnswerDocument } from '../answer/answer.schema';
import { FAQ, FaqDocument } from './faq.schema';

@Injectable()
export class AiService {
  constructor(
    @InjectModel(FAQ.name) private faqModel: Model<FaqDocument>,
    @InjectModel(Answer.name) private answerModel: Model<AnswerDocument>,
  ) {}

  async generateSummary(faqId: string): Promise<string> {
    if (!Types.ObjectId.isValid(faqId)) {
      throw new BadRequestException('Invalid FAQ ID');
    }

    const faq = await this.faqModel.findById(faqId);
    if (!faq) {
      throw new BadRequestException('FAQ not found');
    }

    const topAnswers = await this.answerModel
      .find({ faqId: new Types.ObjectId(faqId) })
      .sort({ upvotes: -1 })
      .limit(3)
      .lean();

    if (topAnswers.length === 0) {
      throw new BadRequestException('No answers available to generate a summary');
    }

    const apiKey = process.env.AI_API_KEY;

    if (apiKey) {
      try {
        const summary = await this.callAiApi(faq.title, topAnswers.map((a) => a.answerText), apiKey);
        faq.summary = summary;
        await faq.save();
        return summary;
      } catch {
        throw new BadRequestException('AI service unavailable. Please try again later.');
      }
    }

    const fallbackSummary = this.generateFallbackSummary(faq.title, topAnswers.map((a) => a.answerText));
    faq.summary = fallbackSummary;
    await faq.save();
    return fallbackSummary;
  }

  private async callAiApi(title: string, answerTexts: string[], apiKey: string): Promise<string> {
    const prompt = `Question: "${title}"\n\nTop answers:\n${answerTexts.map((t, i) => `${i + 1}. ${t}`).join('\n')}\n\nSummarize the answer to this question in 2-3 concise sentences:`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a helpful assistant that summarizes Q&A content concisely.' },
          { role: 'user', content: prompt },
        ],
        max_tokens: 200,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      throw new Error(`AI API returned ${response.status}`);
    }

    const json = await response.json();
    return json.choices?.[0]?.message?.content?.trim() || 'Summary unavailable.';
  }

  private generateFallbackSummary(title: string, answerTexts: string[]): string {
    const sentences = answerTexts.flatMap((text) =>
      text.split(/[.!?]+/).map((s) => s.trim()).filter((s) => s.length > 20),
    );

    const keyPoints = sentences.slice(0, 3).map((s) => s.substring(0, 120));
    return keyPoints.length > 0
      ? `Based on community answers: ${keyPoints.join('. ')}.`
      : 'Summary could not be generated automatically.';
  }
}
