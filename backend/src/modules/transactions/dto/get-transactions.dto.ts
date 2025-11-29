import { IsOptional, IsEnum, IsDateString, IsMongoId, IsNumberString, IsString } from 'class-validator';
import { TransactionSource } from '../schemas/transaction.schema';

export class GetTransactionsQueryDto {
  @IsOptional()
  @IsNumberString()
  page?: string = '1';

  @IsOptional()
  @IsNumberString()
  limit?: string = '10';

  @IsOptional()
  @IsMongoId()
  categoryId?: string;

  @IsOptional()
  @IsEnum(['income', 'expense'])
  type?: 'income' | 'expense';

  @IsOptional()
  @IsString()
  source?: 'manual' | 'plaid';

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  sortBy?: string = 'date';

  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'desc';
}

export interface TransactionFilters {
  page: number;
  limit: number;
  categoryId?: string;
  type?: 'income' | 'expense';
  source?: 'manual' | 'plaid';
  startDate?: Date;
  endDate?: Date;
  search?: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

export interface PaginatedTransactionsResponse {
  transactions: any[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
