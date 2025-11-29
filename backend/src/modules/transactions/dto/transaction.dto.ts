import { IsString, IsNumber, IsOptional, IsDateString, IsMongoId, IsEnum } from 'class-validator';

export class CreateTransactionDto {
  @IsNumber()
  amount: number; // Always positive in form

  @IsString()
  name: string; // Transaction name/description

  @IsEnum(['income', 'expense'])
  type: 'income' | 'expense'; // Transaction type

  @IsDateString()
  date: string;

  @IsMongoId()
  categoryId: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  merchantName?: string;
  
  @IsOptional()
  @IsString()
  location?: string;
}

export class UpdateTransactionDto {
  @IsOptional()
  @IsNumber()
  amount?: number;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(['income', 'expense'])
  type?: 'income' | 'expense';

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsMongoId()
  categoryId?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  merchantName?: string;

  @IsOptional()
  @IsString()
  location?: string;
}
