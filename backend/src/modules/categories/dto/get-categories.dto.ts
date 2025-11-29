import { IsOptional, IsEnum, IsBoolean, IsString } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { CategoryType } from '../schemas/category.schema';

export class GetCategoriesDto {
  @IsOptional()
  @IsEnum(CategoryType, {
    message: 'Type must be either "income" or "expense"'
  })
  type?: CategoryType;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value === 'true';
    }
    return value;
  })
  isActive?: boolean;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @Transform(({ value }) => {
    const parsed = parseInt(value);
    return isNaN(parsed) || parsed < 1 ? 1 : parsed;
  })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @Transform(({ value }) => {
    const parsed = parseInt(value);
    return isNaN(parsed) || parsed < 1 ? 20 : Math.min(parsed, 100);
  })
  limit?: number = 20;
}
