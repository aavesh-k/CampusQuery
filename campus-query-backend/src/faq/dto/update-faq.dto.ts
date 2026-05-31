import { IsString, IsOptional, IsNumber, IsBoolean, IsArray, IsIn, Min, Max, MinLength, MaxLength } from 'class-validator';
import { FAQ_CATEGORIES } from '../faq.schema';

export class UpdateFaqDto {
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsString()
  @MinLength(20)
  @MaxLength(5000)
  description?: string;

  @IsOptional()
  @IsString()
  @IsIn(FAQ_CATEGORIES)
  category?: string;

  @IsOptional()
  @IsString()
  subject?: string;

  @IsOptional()
  @IsString()
  branch?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(8)
  semester?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean;
}
