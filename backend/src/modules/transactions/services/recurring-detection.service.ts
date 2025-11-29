import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Transaction, TransactionDocument } from '../schemas/transaction.schema';
import { randomUUID } from 'crypto';

interface RecurringGroup {
  merchantName: string;
  transactions: TransactionDocument[];
  averageAmount: number;
  averageDaysBetween: number;
}

@Injectable()
export class RecurringDetectionService {
  private readonly logger = new Logger(RecurringDetectionService.name);

  // Configuration constants
  private readonly MIN_OCCURRENCES = 3; // Minimum 3 transactions to be considered recurring
  private readonly AMOUNT_TOLERANCE = 0.05; // 5% tolerance for amount comparison
  private readonly MIN_DAYS_BETWEEN = 25; // Minimum days between transactions (for monthly)
  private readonly MAX_DAYS_BETWEEN = 35; // Maximum days between transactions (for monthly)

  constructor(@InjectModel(Transaction.name) private transactionModel: Model<TransactionDocument>) {}

  /**
   * Detect and mark recurring expenses for a specific user
   */
  async detectRecurringExpenses(userId: string): Promise<void> {
    this.logger.log(`Starting recurring expense detection for user: ${userId}`);

    try {
      // Reset all existing recurring flags for this user
      await this.transactionModel.updateMany(
        { userId: new Types.ObjectId(userId) },
        { $set: { isRecurring: false, recurringGroupId: null } }
      );

      // Get all expense transactions for the user, sorted by merchant and date
      const transactions = await this.transactionModel
        .find({
          userId: new Types.ObjectId(userId),
          amount: { $gt: 0 }, // Only expenses (positive amounts in Plaid convention)
          merchantName: { $exists: true, $ne: '' }
        })
        .sort({ merchantName: 1, date: 1 })
        .lean()
        .exec();

      if (transactions.length < this.MIN_OCCURRENCES) {
        this.logger.log(`Not enough transactions to detect recurring expenses for user: ${userId}`);
        return;
      }

      // Group transactions by merchant
      const merchantGroups = this.groupByMerchant(transactions);

      // Detect recurring patterns in each merchant group
      const recurringGroups = this.detectRecurringPatterns(merchantGroups);

      // Mark transactions as recurring in database
      await this.markRecurringTransactions(recurringGroups);

      this.logger.log(
        `Completed recurring expense detection for user: ${userId}. Found ${recurringGroups.length} recurring groups.`
      );
    } catch (error) {
      this.logger.error(`Error detecting recurring expenses for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Get all recurring transactions for a user
   */
  async getRecurringTransactions(userId: string): Promise<Transaction[]> {
    return this.transactionModel
      .find({
        userId: new Types.ObjectId(userId),
        isRecurring: true
      })
      .populate('categoryId', 'name type color icon')
      .sort({ date: -1 })
      .lean()
      .exec()
      .then(
        (transactions) =>
          transactions.map((transaction) => ({
            ...transaction,
            category_info: transaction.categoryId
          })) as any
      );
  }

  /**
   * Get recurring groups with statistics
   */
  async getRecurringGroups(userId: string): Promise<any[]> {
    const recurringTransactions = await this.transactionModel
      .find({
        userId: new Types.ObjectId(userId),
        isRecurring: true
      })
      .populate('categoryId', 'name type color icon')
      .sort({ date: -1 })
      .lean()
      .exec();

    // Group by recurringGroupId
    const groupMap = new Map<string, any>();

    for (const transaction of recurringTransactions) {
      const groupId = transaction.recurringGroupId;
      if (!groupId) continue;

      if (!groupMap.has(groupId)) {
        groupMap.set(groupId, {
          groupId,
          merchantName: transaction.merchantName,
          transactions: [],
          totalOccurrences: 0,
          averageAmount: 0,
          nextExpectedDate: null,
          category: transaction.categoryId
        });
      }

      const group = groupMap.get(groupId);
      group.transactions.push(transaction);
    }

    // Calculate statistics for each group
    const groups = Array.from(groupMap.values()).map((group) => {
      const amounts = group.transactions.map((t: any) => t.amount);
      const dates = group.transactions
        .map((t: any) => new Date(t.date).getTime())
        .sort((a: number, b: number) => a - b);

      // Calculate average amount
      group.averageAmount = amounts.reduce((sum: number, amt: number) => sum + amt, 0) / amounts.length;

      // Calculate average days between transactions
      const daysBetween: number[] = [];
      for (let i = 1; i < dates.length; i++) {
        const days = (dates[i] - dates[i - 1]) / (1000 * 60 * 60 * 24);
        daysBetween.push(days);
      }
      const avgDaysBetween =
        daysBetween.length > 0 ? daysBetween.reduce((sum, days) => sum + days, 0) / daysBetween.length : 30;

      // Estimate next expected date
      const lastDate = dates[dates.length - 1];
      group.nextExpectedDate = new Date(lastDate + avgDaysBetween * 24 * 60 * 60 * 1000);

      group.totalOccurrences = group.transactions.length;
      group.frequency = Math.round(avgDaysBetween);

      return group;
    });

    return groups.sort((a, b) => b.totalOccurrences - a.totalOccurrences);
  }

  /**
   * Group transactions by merchant name
   */
  private groupByMerchant(transactions: any[]): Map<string, any[]> {
    const groups = new Map<string, any[]>();

    for (const transaction of transactions) {
      const merchant = transaction.merchantName?.toLowerCase().trim();
      if (!merchant) continue;

      if (!groups.has(merchant)) {
        groups.set(merchant, []);
      }
      groups.get(merchant)!.push(transaction);
    }

    return groups;
  }

  /**
   * Detect recurring patterns within merchant groups
   */
  private detectRecurringPatterns(merchantGroups: Map<string, any[]>): RecurringGroup[] {
    const recurringGroups: RecurringGroup[] = [];

    for (const [merchantName, transactions] of merchantGroups.entries()) {
      if (transactions.length < this.MIN_OCCURRENCES) {
        continue;
      }

      // Sort transactions by date
      const sortedTransactions = transactions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      // Try to find recurring patterns
      const patterns = this.findRecurringSequences(sortedTransactions);

      if (patterns.length > 0) {
        for (const pattern of patterns) {
          recurringGroups.push({
            merchantName,
            transactions: pattern.transactions,
            averageAmount: pattern.averageAmount,
            averageDaysBetween: pattern.averageDaysBetween
          });
        }
      }
    }

    return recurringGroups;
  }

  /**
   * Find recurring sequences in a list of transactions
   */
  private findRecurringSequences(transactions: any[]): any[] {
    const sequences: any[] = [];

    // Use a sliding window approach to find groups of similar transactions
    for (let i = 0; i < transactions.length - this.MIN_OCCURRENCES + 1; i++) {
      const sequence = [transactions[i]];
      const baseAmount = transactions[i].amount;

      for (let j = i + 1; j < transactions.length; j++) {
        const currentTransaction = transactions[j];

        // Check if amount is similar (within tolerance)
        if (!this.isSimilarAmount(baseAmount, currentTransaction.amount)) {
          continue;
        }

        // Check if time gap is approximately 1 month
        const lastTransaction = sequence[sequence.length - 1];
        const daysBetween = this.getDaysBetween(lastTransaction.date, currentTransaction.date);

        if (daysBetween >= this.MIN_DAYS_BETWEEN && daysBetween <= this.MAX_DAYS_BETWEEN) {
          sequence.push(currentTransaction);
        }
      }

      // If we found enough transactions in the sequence, it's recurring
      if (sequence.length >= this.MIN_OCCURRENCES) {
        // Calculate average days between transactions
        const daysBetweenList: number[] = [];
        for (let k = 1; k < sequence.length; k++) {
          daysBetweenList.push(this.getDaysBetween(sequence[k - 1].date, sequence[k].date));
        }
        const averageDaysBetween = daysBetweenList.reduce((sum, days) => sum + days, 0) / daysBetweenList.length;

        // Calculate average amount
        const averageAmount = sequence.reduce((sum, t) => sum + t.amount, 0) / sequence.length;

        sequences.push({
          transactions: sequence,
          averageAmount,
          averageDaysBetween
        });

        // Skip transactions that are already part of this sequence
        i += sequence.length - 1;
      }
    }

    return sequences;
  }

  /**
   * Check if two amounts are similar within tolerance
   */
  private isSimilarAmount(amount1: number, amount2: number): boolean {
    const difference = Math.abs(amount1 - amount2);
    const average = (amount1 + amount2) / 2;
    const tolerance = average * this.AMOUNT_TOLERANCE;
    return difference <= tolerance;
  }

  /**
   * Calculate days between two dates
   */
  private getDaysBetween(date1: Date, date2: Date): number {
    const time1 = new Date(date1).getTime();
    const time2 = new Date(date2).getTime();
    const diffTime = Math.abs(time2 - time1);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * Mark transactions as recurring in the database
   */
  private async markRecurringTransactions(recurringGroups: RecurringGroup[]): Promise<void> {
    const bulkOps: any[] = [];

    for (const group of recurringGroups) {
      const groupId = randomUUID(); // Generate unique group ID

      for (const transaction of group.transactions) {
        bulkOps.push({
          updateOne: {
            filter: { _id: transaction._id },
            update: {
              $set: {
                isRecurring: true,
                recurringGroupId: groupId
              }
            }
          }
        });
      }
    }

    if (bulkOps.length > 0) {
      await this.transactionModel.bulkWrite(bulkOps);
      this.logger.log(`Marked ${bulkOps.length} transactions as recurring`);
    }
  }
}
