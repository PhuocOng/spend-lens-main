import { Injectable, Logger, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  PlaidApi,
  LinkTokenCreateRequest,
  ItemPublicTokenExchangeRequest,
  AccountsGetRequest,
  TransactionsSyncRequest
} from 'plaid';
import { createPlaidConfig, plaidConfig } from '../../../config/plaid.config';
import * as crypto from 'crypto';
import { CreateLinkTokenDto } from '../dto/create-link-token.dto';
import { ExchangePublicTokenDto } from '../dto/exchange-public-token.dto';
import { Account, AccountDocument } from '../schemas/account.schema';
import { BankConnection, BankConnectionDocument } from '../schemas/bank-connection.schema';
import console from 'console';
import { Transaction, TransactionDocument, TransactionSource } from '@/modules/transactions/schemas/transaction.schema';

@Injectable()
export class PlaidService {
  private readonly logger = new Logger(PlaidService.name);
  private readonly plaidClient: PlaidApi;

  constructor(
    private configService: ConfigService,
    @InjectModel(BankConnection.name) private bankConnectionModel: Model<BankConnectionDocument>,
    @InjectModel(Account.name) private accountModel: Model<AccountDocument>,
    @InjectModel(Transaction.name) private transactionModel: Model<TransactionDocument>
  ) {
    this.plaidClient = createPlaidConfig(configService);
  }

  async createLinkToken(userId: string, dto: CreateLinkTokenDto) {
    try {
      const request: LinkTokenCreateRequest = {
        user: {
          client_user_id: userId
        },
        client_name: plaidConfig.clientName,
        products: plaidConfig.products,
        country_codes: plaidConfig.countryCodes,
        language: 'en',
        redirect_uri: plaidConfig.redirectUri,
        webhook: plaidConfig.webhook
      };

      const response = await this.plaidClient.linkTokenCreate(request);

      this.logger.log(`Link token created for user ${userId}`);

      return {
        link_token: response.data.link_token,
        expiration: response.data.expiration
      };
    } catch (error) {
      this.logger.error(`Failed to create link token for user ${userId}:`, error);

      if (error?.error_type) {
        throw new BadRequestException({
          message: 'Failed to create link token',
          error: error.error_message,
          code: error.error_code
        });
      }

      throw new InternalServerErrorException('Failed to create link token');
    }
  }

  async exchangePublicToken(userId: string, dto: ExchangePublicTokenDto) {
    try {
      // Exchange public token for access token
      const exchangeRequest: ItemPublicTokenExchangeRequest = {
        public_token: dto.public_token
      };

      const exchangeResponse = await this.plaidClient.itemPublicTokenExchange(exchangeRequest);
      const { access_token, item_id } = exchangeResponse.data;

      // Encrypt access token
      const encryptedAccessToken = this.encryptAccessToken(access_token);

      // Get account information
      const accountsRequest: AccountsGetRequest = {
        access_token
      };

      const accountsResponse = await this.plaidClient.accountsGet(accountsRequest);
      const { accounts } = accountsResponse.data;

      // Save bank connection
      const bankConnection = new this.bankConnectionModel({
        userId: new Types.ObjectId(userId),
        itemId: item_id,
        accessToken: encryptedAccessToken,
        institutionId: dto.metadata.institution?.institution_id,
        institutionName: dto.metadata.institution?.name,
        status: 'connected',
        lastSynced: new Date()
      });

      await bankConnection.save();

      // Save accounts
      const savedAccounts: AccountDocument[] = [];
      for (const account of accounts) {
        const newAccount = new this.accountModel({
          accountId: account.account_id,
          userId: new Types.ObjectId(userId),
          itemId: item_id,
          name: account.name,
          officialName: account.official_name,
          type: account.type,
          subtype: account.subtype,
          currentBalance: account.balances.current,
          availableBalance: account.balances.available,
          isoCurrencyCode: account.balances.iso_currency_code,
          mask: account.mask
        });

        const saved = await newAccount.save();
        savedAccounts.push(saved);
      }

      // Trigger initial transaction sync
      this.syncTransactions(userId, item_id).catch((error) => {
        this.logger.error(`Failed to sync initial transactions for item ${item_id}:`, error);
      });

      this.logger.log(`Successfully connected bank account for user ${userId}, item ${item_id}`);

      return {
        success: true,
        item_id,
        institution: {
          id: dto.metadata.institution?.institution_id,
          name: dto.metadata.institution?.name
        },
        accounts: savedAccounts.map((acc) => ({
          id: acc.accountId,
          name: acc.name,
          type: acc.type,
          subtype: acc.subtype,
          balance: acc.currentBalance
        })),
        message: 'Bank account connected successfully'
      };
    } catch (error) {
      this.logger.error(`Failed to exchange public token for user ${userId}:`, error);

      if (error?.error_type) {
        throw new BadRequestException({
          message: 'Failed to connect bank account',
          error: error.error_message,
          code: error.error_code
        });
      }

      throw new InternalServerErrorException('Failed to connect bank account');
    }
  }

  async syncTransactions(userId: string, itemId?: string) {
    try {
      const userObjectId = new Types.ObjectId(userId);
      const query = itemId ? { userId: userObjectId, itemId } : { userId: userObjectId };
      const bankConnections = await this.bankConnectionModel.find(query);

      for (const connection of bankConnections) {
        await this.syncTransactionsForConnection(connection);
      }

      this.logger.log(`Transaction sync completed for user ${userId}`);
    } catch (error) {
      this.logger.error(`Failed to sync transactions for user ${userId}:`, error);
      throw error;
    }
  }

  async resetSyncCursor(userId: string) {
    try {
      const userObjectId = new Types.ObjectId(userId);

      // Reset cursor for all bank connections of this user
      await this.bankConnectionModel.updateMany({ userId: userObjectId }, { $unset: { cursor: '' } });

      // Optionally, delete existing Plaid transactions to start fresh
      const deletedCount = await this.transactionModel.deleteMany({
        userId: userObjectId,
        source: 'plaid'
      });

      this.logger.log(
        `Reset sync cursor for user ${userId}, deleted ${deletedCount.deletedCount} existing Plaid transactions`
      );
    } catch (error) {
      this.logger.error(`Failed to reset sync cursor for user ${userId}:`, error);
      throw error;
    }
  }

  private async syncTransactionsForConnection(connection: BankConnectionDocument) {
    try {
      this.logger.log(`Syncing transactions for connection: ${connection.itemId}`);
      this.logger.log(`Current cursor: ${connection.cursor || 'none'}`);
      const accessToken = this.decryptAccessToken(connection.accessToken);

      const request: TransactionsSyncRequest = {
        access_token: accessToken,
        cursor: connection.cursor || undefined
      };

      this.logger.log(`Sending sync request to Plaid with cursor: ${request.cursor || 'none'}`);

      const response = await this.plaidClient.transactionsSync(request);
      const { added, modified, removed, next_cursor, has_more } = response.data;

      this.logger.log(`Plaid API response status: ${response.status}`);
      this.logger.log(`Full Plaid response:`, JSON.stringify(response.data, null, 2));
      this.logger.log(`Plaid response: ${added.length} added, ${modified.length} modified, ${removed.length} removed`);
      this.logger.log(`Has more: ${has_more}, Next cursor: ${next_cursor}`);

      if (added.length > 0) {
        this.logger.log(`First added transaction:`, JSON.stringify(added[0], null, 2));
      }

      // Process added transactions
      for (const transaction of added) {
        await this.saveTransaction(transaction, connection.userId, connection.itemId);
      }

      // Process modified transactions
      for (const transaction of modified) {
        await this.updateTransaction(transaction, connection.userId);
      }

      // Process removed transactions
      for (const removedId of removed) {
        await this.transactionModel.findOneAndDelete({
          transactionId: removedId.transaction_id,
          userId: new Types.ObjectId(connection.userId)
        });
      }

      // Update cursor
      await this.bankConnectionModel.findByIdAndUpdate(connection._id, {
        cursor: next_cursor,
        lastSynced: new Date()
      });

      // Check total transactions in database for this user
      const totalTransactions = await this.transactionModel.countDocuments({
        userId: new Types.ObjectId(connection.userId)
      });
      const plaidTransactions = await this.transactionModel.countDocuments({
        userId: new Types.ObjectId(connection.userId),
        source: 'plaid'
      });

      this.logger.log(`Total transactions in DB: ${totalTransactions}, Plaid transactions: ${plaidTransactions}`);

      this.logger.log(
        `Synced ${added.length} added, ${modified.length} modified, ${removed.length} removed transactions for item ${connection.itemId}`
      );

      // If there are more transactions, continue syncing
      if (has_more) {
        await this.syncTransactionsForConnection(connection);
      }
    } catch (error) {
      this.logger.error(`Failed to sync transactions for connection ${connection.itemId}:`, error);

      // Handle decryption errors
      if (error.message && error.message.includes('Access token decryption failed')) {
        this.logger.error(
          `Access token decryption failed for connection ${connection.itemId}. Marking as login required.`
        );
        await this.bankConnectionModel.findByIdAndUpdate(connection._id, {
          status: 'login_required',
          lastError: 'Access token decryption failed - re-authentication required'
        });
        return; // Don't throw, just mark as requiring re-auth
      }

      if (error?.error_type) {
        // Handle specific Plaid errors
        if (error.error_code === 'ITEM_LOGIN_REQUIRED') {
          await this.bankConnectionModel.findByIdAndUpdate(connection._id, {
            status: 'login_required'
          });
        }
      }

      throw error;
    }
  }

  private async saveTransaction(transaction: any, userId: string, itemId: string) {
    const userObjectId = new Types.ObjectId(userId);

    const existingTransaction = await this.transactionModel.findOne({
      transactionId: transaction.transaction_id,
      userId: userObjectId
    });

    if (existingTransaction) {
      return existingTransaction;
    }

    const newTransaction = new this.transactionModel({
      transactionId: transaction.transaction_id,
      userId: userObjectId,
      itemId,
      accountId: transaction.account_id,
      amount: transaction.amount,
      isoCurrencyCode: transaction.iso_currency_code,
      unofficialCurrencyCode: transaction.unofficial_currency_code,
      category: transaction.category,
      plaidCategoryId: transaction.category_id, // Store Plaid's category ID separately
      type: transaction.type,
      subtype: transaction.subtype,
      name: transaction.name,
      merchantName: transaction.merchant_name,
      paymentChannel: transaction.payment_channel,
      date: new Date(transaction.date),
      location: transaction.location,
      paymentMeta: transaction.payment_meta,
      accountOwner: transaction.account_owner,
      source: TransactionSource.PLAID // Mark as Plaid transaction
      // Note: categoryId is not set, will be null for Plaid transactions initially
    });

    return await newTransaction.save();
  }

  private async updateTransaction(transaction: any, userId: string) {
    return await this.transactionModel.findOneAndUpdate(
      {
        transactionId: transaction.transaction_id,
        userId: new Types.ObjectId(userId)
      },
      {
        amount: transaction.amount,
        category: transaction.category,
        plaidCategoryId: transaction.category_id, // Store Plaid's category ID separately
        name: transaction.name,
        merchantName: transaction.merchant_name,
        date: new Date(transaction.date),
        location: transaction.location,
        paymentMeta: transaction.payment_meta,
        accountOwner: transaction.account_owner
        // Note: Don't update categoryId, keep existing manual category assignment
      },
      { new: true }
    );
  }

  async getBankConnections(userId: string) {
    return await this.bankConnectionModel.find({ userId: new Types.ObjectId(userId) }).exec();
  }

  async getAccounts(userId: string) {
    return await this.accountModel.find({ userId: new Types.ObjectId(userId) }).exec();
  }

  async getTransactions(userId: string, limit = 20, offset = 0) {
    const userObjectId = new Types.ObjectId(userId);
    const [transactions, total] = await Promise.all([
      this.transactionModel.find({ userId: userObjectId }).sort({ date: -1 }).limit(limit).skip(offset).exec(),
      this.transactionModel.countDocuments({ userId: userObjectId }).exec()
    ]);

    return {
      transactions,
      total
    };
  }

  private encryptAccessToken(accessToken: string): string {
    const algorithm = 'aes-256-gcm';
    const secret = this.configService.get('ENCRYPTION_SECRET') || 'default-secret-key-change-in-production';
    const key = crypto.scryptSync(secret, 'salt', 32);
    const iv = crypto.randomBytes(16);

    const cipher = crypto.createCipheriv(algorithm, key, iv);
    cipher.setAAD(Buffer.from('plaid-access-token'));

    let encrypted = cipher.update(accessToken, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag();

    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  }

  private decryptAccessToken(encryptedToken: string): string {
    try {
      this.logger.log(`Attempting to decrypt access token: ${encryptedToken.substring(0, 50)}...`);

      const algorithm = 'aes-256-gcm';
      const secret = this.configService.get('ENCRYPTION_SECRET') || 'default-secret-key-change-in-production';
      const key = crypto.scryptSync(secret, 'salt', 32);

      // Validate token format
      const parts = encryptedToken.split(':');
      if (parts.length !== 3) {
        throw new Error(`Invalid encrypted token format: expected 3 parts, got ${parts.length}`);
      }

      const [ivHex, authTagHex, encrypted] = parts;

      // Validate hex strings
      if (!ivHex || !authTagHex || !encrypted) {
        throw new Error('Invalid encrypted token: missing required parts');
      }

      let iv: Buffer, authTag: Buffer;
      try {
        iv = Buffer.from(ivHex, 'hex');
        authTag = Buffer.from(authTagHex, 'hex');
      } catch (error) {
        throw new Error(`Invalid hex encoding in encrypted token: ${error.message}`);
      }

      const decipher = crypto.createDecipheriv(algorithm, key, iv);
      decipher.setAAD(Buffer.from('plaid-access-token'));
      decipher.setAuthTag(authTag);

      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      this.logger.log('Access token decrypted successfully');
      return decrypted;
    } catch (error) {
      this.logger.error(`Failed to decrypt access token: ${error.message}`, error.stack);
      throw new Error(`Access token decryption failed: ${error.message}`);
    }
  }

  // Analytics Methods
  async getSpendingByCategory(userId: string, startDate: Date, endDate: Date) {
    try {
      const transactions = await this.transactionModel
        .find({
          userId: new Types.ObjectId(userId),
          date: { $gte: startDate, $lte: endDate },
          amount: { $gt: 0 } // Only expenses (positive amounts in Plaid)
        })
        .populate('categoryId', 'name type color icon')
        .lean()
        .exec();

      const categorySpending = new Map<string, { amount: number; color: string; categoryId: string | null }>();

      transactions.forEach((transaction: any) => {
        let categoryName: string;
        let categoryColor: string;
        let categoryId: string | null = null;

        // Prefer populated category (manual categorization) over Plaid category
        if (transaction.categoryId && transaction.categoryId.name) {
          categoryName = transaction.categoryId.name;
          categoryColor = transaction.categoryId.color; // Use category's color
          categoryId = transaction.categoryId._id?.toString() || null;
        } else if (transaction.category && transaction.category.length > 0) {
          // Fallback to Plaid category
          categoryName = transaction.category[0];
          categoryColor = ''; // No color for Plaid categories, will be generated in frontend
        } else {
          categoryName = 'Other';
          categoryColor = '#B2B2B2'; // Gray color for Other category
        }

        const existing = categorySpending.get(categoryName) || { amount: 0, color: categoryColor, categoryId };
        existing.amount += transaction.amount;
        categorySpending.set(categoryName, existing);
      });

      const result = Array.from(categorySpending.entries())
        .map(([name, data]) => ({
          name,
          value: Math.round(data.amount * 100) / 100,
          color: data.color,
          categoryId: data.categoryId
        }))
        .sort((a, b) => b.value - a.value);

      return {
        data: result,
        total: result.reduce((sum, item) => sum + item.value, 0),
        period: { startDate, endDate }
      };
    } catch (error) {
      this.logger.error('Error getting spending by category:', error);
      throw new InternalServerErrorException('Failed to fetch spending by category');
    }
  }

  async getMonthlyTrends(userId: string, months: number) {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setMonth(endDate.getMonth() - months);

      this.logger.log(
        `Getting monthly trends for user ${userId} from ${startDate.toISOString()} to ${endDate.toISOString()}`
      );

      const transactions = await this.transactionModel
        .find({
          userId: new Types.ObjectId(userId),
          date: { $gte: startDate, $lte: endDate }
        })
        .populate('categoryId', 'name type color icon')
        .sort({ date: 1 })
        .lean()
        .exec();

      this.logger.log(`Found ${transactions.length} transactions for monthly trends`);

      // Use a simple object instead of Map to avoid reference issues
      const monthlyData: { [key: string]: { income: number; expenses: number } } = {};

      // Initialize all months in the range with zero values
      for (let i = 0; i < months; i++) {
        const monthDate = new Date(endDate);
        monthDate.setMonth(endDate.getMonth() - months + 1 + i);
        const monthKey = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;
        monthlyData[monthKey] = { income: 0, expenses: 0 };
        this.logger.log(`Initialized month ${monthKey}`);
      }

      // Populate with actual transaction data
      transactions.forEach((transaction: any) => {
        // Ensure transaction.date is a proper Date object
        const transactionDate = transaction.date instanceof Date ? transaction.date : new Date(transaction.date);
        const monthKey = `${transactionDate.getFullYear()}-${String(transactionDate.getMonth() + 1).padStart(2, '0')}`;

        this.logger.log(
          `Processing transaction: ${transaction.name}, amount: ${transaction.amount}, date: ${transactionDate.toISOString()}, monthKey: ${monthKey}`
        );

        // Only process if the month is in our range
        if (monthlyData[monthKey]) {
          if (transaction.amount > 0) {
            monthlyData[monthKey].expenses += transaction.amount;
            this.logger.log(
              `Added expense ${transaction.amount} to ${monthKey}, total expenses: ${monthlyData[monthKey].expenses}`
            );
          } else {
            monthlyData[monthKey].income += Math.abs(transaction.amount);
            this.logger.log(
              `Added income ${Math.abs(transaction.amount)} to ${monthKey}, total income: ${monthlyData[monthKey].income}`
            );
          }
        } else {
          this.logger.log(`Month ${monthKey} not in range, skipping transaction`);
        }
      });

      console.log('monthlyData :>> ', monthlyData);

      // Convert to result array
      const result = Object.entries(monthlyData)
        .map(([month, data]) => ({
          month,
          income: Math.round(data.income * 100) / 100,
          expenses: Math.round(data.expenses * 100) / 100,
          net: Math.round((data.income - data.expenses) * 100) / 100
        }))
        .sort((a, b) => a.month.localeCompare(b.month));

      this.logger.log(`Final monthly trends result:`, result);

      return { data: result, period: { startDate, endDate } };
    } catch (error) {
      this.logger.error('Error getting monthly trends:', error);
      throw new InternalServerErrorException('Failed to fetch monthly trends');
    }
  }

  async getAccountBalances(userId: string) {
    try {
      const accounts = await this.accountModel
        .find({ userId: new Types.ObjectId(userId) })
        .sort({ currentBalance: -1 })
        .exec();

      const result = accounts.map((account) => ({
        name: account.name,
        balance: Math.round((account.currentBalance || 0) * 100) / 100,
        type: account.type,
        subtype: account.subtype,
        color: this.getAccountTypeColor(account.type)
      }));

      const total = result.reduce((sum, account) => sum + account.balance, 0);

      return { data: result, total: Math.round(total * 100) / 100 };
    } catch (error) {
      this.logger.error('Error getting account balances:', error);
      throw new InternalServerErrorException('Failed to fetch account balances');
    }
  }

  async getIncomeExpenses(userId: string, period: string) {
    try {
      const endDate = new Date();
      const startDate = new Date();

      // Calculate start date based on period
      switch (period) {
        case 'weekly':
          startDate.setDate(endDate.getDate() - 7 * 12); // 12 weeks
          break;
        case 'yearly':
          startDate.setFullYear(endDate.getFullYear() - 2); // 2 years
          break;
        default: // monthly
          startDate.setMonth(endDate.getMonth() - 12); // 12 months
      }

      const transactions = await this.transactionModel
        .find({
          userId: new Types.ObjectId(userId),
          date: { $gte: startDate, $lte: endDate }
        })
        .populate('categoryId', 'name type color icon')
        .sort({ date: 1 })
        .lean()
        .exec();

      const periodData = new Map<string, { income: number; expenses: number }>();

      // Initialize all periods in the range with zero values
      const currentDate = new Date(startDate);
      while (currentDate <= endDate) {
        let periodKey: string;

        switch (period) {
          case 'weekly':
            const weekStart = new Date(currentDate);
            weekStart.setDate(weekStart.getDate() - weekStart.getDay()); // Start of week (Sunday)
            periodKey = weekStart.toISOString().substring(0, 10);
            currentDate.setDate(currentDate.getDate() + 7); // Move to next week
            break;
          case 'yearly':
            periodKey = currentDate.getFullYear().toString();
            currentDate.setFullYear(currentDate.getFullYear() + 1); // Move to next year
            break;
          default: // monthly
            periodKey = currentDate.toISOString().substring(0, 7);
            currentDate.setMonth(currentDate.getMonth() + 1); // Move to next month
        }

        if (!periodData.has(periodKey)) {
          periodData.set(periodKey, { income: 0, expenses: 0 });
        }
      }

      // Now populate with actual transaction data
      transactions.forEach((transaction: any) => {
        let periodKey: string;
        const transactionDate = transaction.date instanceof Date ? transaction.date : new Date(transaction.date);

        switch (period) {
          case 'weekly':
            const weekStart = new Date(transactionDate);
            weekStart.setDate(weekStart.getDate() - weekStart.getDay());
            periodKey = weekStart.toISOString().substring(0, 10);
            break;
          case 'yearly':
            periodKey = transactionDate.getFullYear().toString();
            break;
          default: // monthly
            periodKey = transactionDate.toISOString().substring(0, 7);
        }

        // Only process if the period is in our range
        if (periodData.has(periodKey)) {
          const data = periodData.get(periodKey)!;

          if (transaction.amount > 0) {
            data.expenses += transaction.amount;
          } else {
            data.income += Math.abs(transaction.amount);
          }
        }
      });

      const result = Array.from(periodData.entries())
        .map(([period, data]) => ({
          period,
          income: Math.round(data.income * 100) / 100,
          expenses: Math.round(data.expenses * 100) / 100,
          net: Math.round((data.income - data.expenses) * 100) / 100,
          savingsRate: data.income > 0 ? Math.round(((data.income - data.expenses) / data.income) * 100 * 100) / 100 : 0
        }))
        .sort((a, b) => a.period.localeCompare(b.period));

      return { data: result, period: { startDate, endDate, type: period } };
    } catch (error) {
      this.logger.error('Error getting income/expenses:', error);
      throw new InternalServerErrorException('Failed to fetch income/expenses data');
    }
  }

  private getAccountTypeColor(accountType: string): string {
    const colorMap: { [key: string]: string } = {
      depository: '#4ECDC4',
      credit: '#FF6B6B',
      loan: '#FFEAA7',
      investment: '#45B7D1',
      other: '#B2B2B2'
    };

    return colorMap[accountType] || '#B2B2B2';
  }

  // Method to create fake transactions in Plaid sandbox for testing
  async createSandboxTransactions(userId: string) {
    try {
      const connections = await this.bankConnectionModel.find({
        userId: new Types.ObjectId(userId)
      });

      if (connections.length === 0) {
        throw new BadRequestException('No bank connections found for user');
      }

      for (const connection of connections) {
        const accessToken = this.decryptAccessToken(connection.accessToken);

        // Create some fake transactions in sandbox
        const sandboxTransactions = [
          {
            access_token: accessToken,
            test_clock_advance_time: 1,
            fire_webhook: true
          }
        ];

        this.logger.log(`Creating sandbox transactions for item: ${connection.itemId}`);

        // Note: In production, you would use plaidClient.sandboxTransactionsForceCreate
        // But for now, let's just try to sync and see what happens
      }

      return { message: 'Sandbox transaction creation attempted' };
    } catch (error) {
      this.logger.error('Error creating sandbox transactions:', error);
      throw error;
    }
  }

  async getSummaryStats(userId: string) {
    try {
      const now = new Date();
      const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

      // Get current month transactions
      const currentMonthTransactions = await this.transactionModel
        .find({
          userId: new Types.ObjectId(userId),
          date: { $gte: currentMonthStart, $lte: now }
        })
        .populate('categoryId', 'name type color icon')
        .lean()
        .exec();

      // Get last month transactions
      const lastMonthTransactions = await this.transactionModel
        .find({
          userId: new Types.ObjectId(userId),
          date: { $gte: lastMonthStart, $lte: lastMonthEnd }
        })
        .lean()
        .exec();

      // Calculate current month stats
      const currentIncome = currentMonthTransactions
        .filter((t: any) => t.amount < 0)
        .reduce((sum, t: any) => sum + Math.abs(t.amount), 0);

      const currentExpenses = currentMonthTransactions
        .filter((t: any) => t.amount > 0)
        .reduce((sum, t: any) => sum + t.amount, 0);

      const currentNet = currentIncome - currentExpenses;

      // Calculate last month stats
      const lastIncome = lastMonthTransactions
        .filter((t: any) => t.amount < 0)
        .reduce((sum, t: any) => sum + Math.abs(t.amount), 0);

      const lastExpenses = lastMonthTransactions
        .filter((t: any) => t.amount > 0)
        .reduce((sum, t: any) => sum + t.amount, 0);

      const lastNet = lastIncome - lastExpenses;

      // Calculate percentage changes
      const incomeChange = lastIncome > 0 ? ((currentIncome - lastIncome) / lastIncome) * 100 : 0;
      const expensesChange = lastExpenses > 0 ? ((currentExpenses - lastExpenses) / lastExpenses) * 100 : 0;
      const netChange = lastNet !== 0 ? ((currentNet - lastNet) / Math.abs(lastNet)) * 100 : 0;

      // Get top spending category
      const categorySpending = new Map<string, { name: string; amount: number; color: string }>();
      currentMonthTransactions
        .filter((t: any) => t.amount > 0)
        .forEach((t: any) => {
          const categoryName = t.categoryId?.name || t.category?.[0] || 'Other';
          const categoryColor = t.categoryId?.color || '#B2B2B2';
          const existing = categorySpending.get(categoryName) || {
            name: categoryName,
            amount: 0,
            color: categoryColor
          };
          existing.amount += t.amount;
          categorySpending.set(categoryName, existing);
        });

      const topCategory = Array.from(categorySpending.values()).sort((a, b) => b.amount - a.amount)[0] || {
        name: 'None',
        amount: 0,
        color: '#B2B2B2'
      };

      // Calculate average daily spend
      const daysInMonth = Math.floor((now.getTime() - currentMonthStart.getTime()) / (1000 * 60 * 60 * 24)) || 1;
      const avgDailySpend = currentExpenses / daysInMonth;

      // Calculate financial health score (0-100)
      let healthScore = 50; // base score
      if (currentIncome > 0) {
        const savingsRate = (currentNet / currentIncome) * 100;
        if (savingsRate >= 20) healthScore = 90;
        else if (savingsRate >= 10) healthScore = 75;
        else if (savingsRate >= 0) healthScore = 60;
        else if (savingsRate >= -10) healthScore = 40;
        else healthScore = 20;
      }

      const healthLabel =
        healthScore >= 80 ? 'Excellent' : healthScore >= 60 ? 'Good' : healthScore >= 40 ? 'Fair' : 'Poor';

      return {
        currentMonth: {
          income: Math.round(currentIncome * 100) / 100,
          expenses: Math.round(currentExpenses * 100) / 100,
          net: Math.round(currentNet * 100) / 100,
          transactionCount: currentMonthTransactions.length
        },
        lastMonth: {
          income: Math.round(lastIncome * 100) / 100,
          expenses: Math.round(lastExpenses * 100) / 100,
          net: Math.round(lastNet * 100) / 100,
          transactionCount: lastMonthTransactions.length
        },
        comparison: {
          incomeChange: Math.round(incomeChange * 10) / 10,
          expensesChange: Math.round(expensesChange * 10) / 10,
          netChange: Math.round(netChange * 10) / 10
        },
        insights: {
          topSpendingCategory: {
            name: topCategory.name,
            amount: Math.round(topCategory.amount * 100) / 100,
            color: topCategory.color
          },
          avgDailySpend: Math.round(avgDailySpend * 100) / 100,
          healthScore,
          healthLabel
        }
      };
    } catch (error) {
      this.logger.error('Error getting summary stats:', error);
      throw new InternalServerErrorException('Failed to fetch summary statistics');
    }
  }
}
