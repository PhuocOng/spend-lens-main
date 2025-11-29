import { Controller, Post, Body, Get, Query, Logger, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PlaidService } from './services/plaid.service';
import { CreateLinkTokenDto } from './dto/create-link-token.dto';
import { ExchangePublicTokenDto } from './dto/exchange-public-token.dto';
import { CurrentUser } from '@/common/decorators';
import { User } from '../users/schemas/user.schema';

@Controller('plaid')
@UseGuards(AuthGuard('jwt'))
export class PlaidController {
  private readonly logger = new Logger(PlaidController.name);

  constructor(private readonly plaidService: PlaidService) {}

  @Post('create-link-token')
  async createLinkToken(@CurrentUser() user: User, @Body() createLinkTokenDto: CreateLinkTokenDto) {
    const userId = user._id.toString();

    this.logger.log(`Creating link token for user ${userId}`);

    return await this.plaidService.createLinkToken(userId, createLinkTokenDto);
  }

  @Post('exchange-public-token')
  async exchangePublicToken(@CurrentUser() user: User, @Body() exchangePublicTokenDto: ExchangePublicTokenDto) {
    const userId = user._id.toString();

    return await this.plaidService.exchangePublicToken(userId, exchangePublicTokenDto);
  }

  @Get('bank-connections')
  async getBankConnections(@CurrentUser() user: User) {
    const userId = user._id.toString();

    return await this.plaidService.getBankConnections(userId);
  }

  @Get('accounts')
  async getAccounts(@CurrentUser() user: User) {
    const userId = user._id.toString();

    return await this.plaidService.getAccounts(userId);
  }

  @Get('transactions')
  async getTransactions(
    @CurrentUser() user: User,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
    @Query('page') page?: string
  ) {
    const userId = user._id.toString();

    console.log('userId :>> ', userId);
    const limitNum = limit ? parseInt(limit, 10) : 20;
    const pageNum = page ? parseInt(page, 10) : 1;
    const offsetNum = offset ? parseInt(offset, 10) : (pageNum - 1) * limitNum;

    const result = await this.plaidService.getTransactions(userId, limitNum, offsetNum);

    return {
      transactions: result.transactions,
      pagination: {
        page: pageNum,
        limit: limitNum,
        offset: offsetNum,
        total: result.total,
        totalPages: Math.ceil(result.total / limitNum),
        hasNext: offsetNum + limitNum < result.total,
        hasPrev: pageNum > 1
      }
    };
  }

  @Post('sync-transactions')
  async syncTransactions(@CurrentUser() user: User) {
    console.log('user :>> ', user);
    const userId = user._id.toString();
    console.log('userId :>> ', userId);

    this.logger.log(`Manual transaction sync requested for user ${userId}`);

    await this.plaidService.syncTransactions(userId);

    return { message: 'Transaction sync initiated' };
  }

  @Post('reset-sync')
  async resetSync(@Body() body?: { userId?: string }) {
    // Temporarily allow reset without auth for testing
    const userId = body?.userId || '68f1eb568de940c0d27bdd06'; // Use your user ID for testing

    this.logger.log(`Reset sync requested for user ${userId}`);

    await this.plaidService.resetSyncCursor(userId);

    return { message: 'Sync cursor reset. Run sync-transactions to re-sync all data.' };
  }

  @Get('analytics/spending-by-category')
  async getSpendingByCategory(
    @CurrentUser() user: User,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    const userId = user._id.toString();

    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    return await this.plaidService.getSpendingByCategory(userId, start, end);
  }

  @Get('analytics/monthly-trends')
  async getMonthlyTrends(@CurrentUser() user: User, @Query('months') months?: string) {
    const userId = user._id.toString();
    const monthsNum = months ? parseInt(months, 10) : 6;

    return await this.plaidService.getMonthlyTrends(userId, monthsNum);
  }

  @Get('analytics/account-balances')
  async getAccountBalances(@CurrentUser() user: User) {
    const userId = user._id.toString();

    return await this.plaidService.getAccountBalances(userId);
  }

  @Get('analytics/income-expenses')
  async getIncomeExpenses(@CurrentUser() user: User, @Query('period') period?: string) {
    const userId = user._id.toString();
    const periodType = period || 'monthly'; // monthly, weekly, yearly

    return await this.plaidService.getIncomeExpenses(userId, periodType);
  }

  @Get('analytics/summary')
  async getSummaryStats(@CurrentUser() user: User) {
    const userId = user._id.toString();

    return await this.plaidService.getSummaryStats(userId);
  }
}
