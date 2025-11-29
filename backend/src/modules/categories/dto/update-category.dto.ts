import { IsString, IsOptional, IsEnum, IsBoolean, IsHexColor, IsNumber, Length } from 'class-validator';
import { Transform } from 'class-transformer';
import { CategoryType } from '../schemas/category.schema';

export class UpdateCategoryDto {
  @IsOptional()
  @IsString()
  @Length(1, 50, { message: 'Category name must be between 1 and 50 characters' })
  @Transform(({ value }) => value?.trim())
  name?: string;

  @IsOptional()
  @IsString()
  @Length(0, 200, { message: 'Description must not exceed 200 characters' })
  @Transform(({ value }) => value?.trim())
  description?: string;

  @IsOptional()
  @IsHexColor({ message: 'Color must be a valid hex color (e.g., #3B82F6)' })
  color?: string;

  @IsOptional()
  @IsString()
  @Length(1, 50, { message: 'Icon name must be between 1 and 50 characters' })
  @Transform(({ value }) => value?.trim())
  icon?: string;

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
  @IsNumber({}, { message: 'Sort order must be a number' })
  @Transform(({ value }) => {
    const parsed = parseInt(value);
    return isNaN(parsed) ? 0 : parsed;
  })
  sortOrder?: number;
}
