import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  Res
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Response } from 'express';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TransactionService } from './services/transaction.service';
import { RecurringDetectionService } from './services/recurring-detection.service';
import { CreateTransactionDto, UpdateTransactionDto } from './dto/transaction.dto';
import { GetTransactionsQueryDto, TransactionFilters } from './dto/get-transactions.dto';
import type { User } from '../users/schemas/user.schema';
import console from 'console';

@Controller('transactions')
@UseGuards(AuthGuard('jwt'))
export class TransactionsController {
  constructor(
    private readonly transactionService: TransactionService,
    private readonly recurringDetectionService: RecurringDetectionService
  ) {}

  @Post()
  create(@Body() createTransactionDto: CreateTransactionDto, @CurrentUser() user: User) {
    return this.transactionService.create(createTransactionDto, user._id.toString());
  }

  @Get()
  async findAll(@Query() query: GetTransactionsQueryDto, @CurrentUser() user: User) {
    console.log('user :>> ', user);
    console.log('query :>> ', query);
    console.log('query source :>> ', query.source);

    const filters: TransactionFilters = {
      page: parseInt(query.page || '1') || 1,
      limit: parseInt(query.limit || '10') || 10,
      categoryId: query.categoryId || undefined,
      type: query.type || undefined,
      source: query.source || undefined,
      startDate: query.startDate ? new Date(query.startDate) : undefined,
      endDate: query.endDate ? new Date(query.endDate) : undefined,
      search: query.search || undefined,
      sortBy: query.sortBy || 'date',
      sortOrder: query.sortOrder || 'desc'
    };

    return this.transactionService.findAll(filters, user._id.toString());
  }

  @Get('stats/by-category')
  getStatsByCategory(
    @CurrentUser() user: User,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    return this.transactionService.getStatsByCategory(
      user._id.toString(),
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined
    );
  }

  @Get('stats/by-type')
  getTotalsByType(
    @CurrentUser() user: User,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    return this.transactionService.getTotalsByType(
      user._id.toString(),
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined
    );
  }

  @Get('export/csv')
  async exportToCsv(@Query() query: GetTransactionsQueryDto, @CurrentUser() user: User, @Res() res: Response) {
    const filters: TransactionFilters = {
      page: 1,
      limit: 10000, // Large limit to get all transactions
      categoryId: query.categoryId || undefined,
      type: query.type || undefined,
      source: query.source || undefined,
      startDate: query.startDate ? new Date(query.startDate) : undefined,
      endDate: query.endDate ? new Date(query.endDate) : undefined,
      search: query.search || undefined,
      sortBy: query.sortBy || 'date',
      sortOrder: query.sortOrder || 'desc'
    };

    const csvContent = await this.transactionService.exportToCsv(filters, user._id.toString());

    // Set headers for CSV download
    const filename = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    return res.send(csvContent);
  }

  @Get('recurring')
  getRecurringTransactions(@CurrentUser() user: User) {
    return this.recurringDetectionService.getRecurringTransactions(user._id.toString());
  }

  @Get('recurring/groups')
  getRecurringGroups(@CurrentUser() user: User) {
    return this.recurringDetectionService.getRecurringGroups(user._id.toString());
  }

  @Post('recurring/detect')
  async detectRecurring(@CurrentUser() user: User) {
    await this.recurringDetectionService.detectRecurringExpenses(user._id.toString());
    return { message: 'Recurring expense detection completed successfully' };
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.transactionService.findById(id, user._id.toString());
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTransactionDto: UpdateTransactionDto, @CurrentUser() user: User) {
    return this.transactionService.update(id, updateTransactionDto, user._id.toString());
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.transactionService.remove(id, user._id.toString());
  }
}
