import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Transaction, TransactionDocument, TransactionSource } from '../schemas/transaction.schema';
import { CreateTransactionDto, UpdateTransactionDto } from '../dto/transaction.dto';
import { TransactionFilters, PaginatedTransactionsResponse } from '../dto/get-transactions.dto';
import console from 'console';

@Injectable()
export class TransactionService {
  constructor(@InjectModel(Transaction.name) private transactionModel: Model<TransactionDocument>) {}

  async create(createTransactionDto: CreateTransactionDto, userId: string): Promise<Transaction> {
    // Convert form data to database format
    const transactionData = {
      ...createTransactionDto,
      amount: createTransactionDto.type === 'expense' ? createTransactionDto.amount : -createTransactionDto.amount, // Follow Plaid convention
      userId: new Types.ObjectId(userId), // Explicit conversion needed for document creation
      categoryId: new Types.ObjectId(createTransactionDto.categoryId),
      date: new Date(createTransactionDto.date),
      source: TransactionSource.MANUAL,
      // Convert string location to object format
      location: createTransactionDto.location ? { address: createTransactionDto.location } : undefined
    };

    const transaction = new this.transactionModel(transactionData);

    const savedTransaction = await transaction.save();
    console.log('savedTransaction :>> ', savedTransaction);

    // Return transaction with populated category directly to avoid findById issues
    const populatedTransaction = await this.transactionModel
      .findById(savedTransaction._id)
      .populate('categoryId', 'name type color icon')
      .lean()
      .exec();

    console.log('populatedTransaction :>> ', populatedTransaction);

    if (!populatedTransaction) {
      throw new NotFoundException('Failed to retrieve created transaction');
    }

    return {
      ...populatedTransaction,
      category_info: populatedTransaction.categoryId
    } as any;
  }

  async findAll(filters: TransactionFilters, userId: string): Promise<PaginatedTransactionsResponse> {
    console.log('userId :>> ', userId);
    const { page, limit, categoryId, type, source, startDate, endDate, search, sortBy, sortOrder } = filters;
    console.log('source :>> ', source);

    // Build query - Convert userId to ObjectId for proper matching
    const query: any = { userId: new Types.ObjectId(userId) };

    if (categoryId) {
      query.categoryId = categoryId; // Mongoose auto-converts
    }

    if (source) {
      query.source = source;
      console.log('Adding source filter:', source);
    }

    // Handle type filter (for Plaid: negative = income, positive = expense)
    if (type) {
      if (type === 'income') {
        query.$or = [
          { type: 'income' }, // Manual transactions
          { source: 'plaid', amount: { $lt: 0 } } // Plaid transactions with negative amount
        ];
      } else if (type === 'expense') {
        query.$or = [
          { type: 'expense' }, // Manual transactions
          { source: 'plaid', amount: { $gt: 0 } } // Plaid transactions with positive amount
        ];
      }
    }

    console.log('Final query:', JSON.stringify(query, null, 2));

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = startDate;
      if (endDate) query.date.$lte = endDate;
    }

    if (search) {
      const searchConditions = [
        { name: { $regex: search, $options: 'i' } },
        { merchantName: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } }
      ];

      // If we already have $or conditions from type filter, we need to combine them with $and
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: searchConditions }];
        delete query.$or;
      } else {
        query.$or = searchConditions;
      }
    }

    // Build sort
    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Execute query with pagination
    const skip = (page - 1) * limit;

    const [transactions, totalItems] = await Promise.all([
      this.transactionModel
        .find(query)
        .populate('categoryId', 'name type color icon')
        .sort(sort)
        .limit(limit)
        .skip(skip)
        .lean()
        .exec(),
      this.transactionModel.countDocuments(query)
    ]);

    // Calculate pagination
    const totalPages = Math.ceil(totalItems / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    return {
      transactions: transactions.map((transaction) => ({
        ...transaction,
        category_info: transaction.categoryId
      })),
      pagination: {
        currentPage: page,
        totalPages,
        totalItems,
        itemsPerPage: limit,
        hasNext,
        hasPrev
      }
    };
  }

  async findById(id: string, userId: string): Promise<Transaction> {
    console.log('findById called with:', { id, userId });

    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid transaction ID');
    }

    const query = { _id: id, userId: new Types.ObjectId(userId) };
    console.log('findById query:', query);

    const transaction = await this.transactionModel
      .findOne(query)
      .populate('categoryId', 'name type color icon')
      .lean()
      .exec();

    console.log('findById result:', transaction);

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return {
      ...transaction,
      category_info: transaction.categoryId
    } as any;
  }

  async update(id: string, updateTransactionDto: UpdateTransactionDto, userId: string): Promise<Transaction> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid transaction ID');
    }

    const updateData: any = { ...updateTransactionDto };

    // Convert string dates to Date objects
    if (updateTransactionDto.date) {
      updateData.date = new Date(updateTransactionDto.date);
    }

    // Convert categoryId to ObjectId
    if (updateTransactionDto.categoryId) {
      updateData.categoryId = updateTransactionDto.categoryId; // Mongoose auto-converts
    }

    // Convert string location to object format
    if (updateTransactionDto.location !== undefined) {
      updateData.location = updateTransactionDto.location ? { address: updateTransactionDto.location } : null;
    }

    const transaction = await this.transactionModel
      .findOneAndUpdate({ _id: id, userId: new Types.ObjectId(userId) }, updateData, { new: true })
      .exec();

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return this.findById((transaction as any)._id.toString(), userId);
  }

  async remove(id: string, userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid transaction ID');
    }

    const result = await this.transactionModel.deleteOne({ _id: id, userId: new Types.ObjectId(userId) }).exec();

    if (result.deletedCount === 0) {
      throw new NotFoundException('Transaction not found');
    }
  }

  // Statistics methods
  async getStatsByCategory(userId: string, startDate?: Date, endDate?: Date) {
    const matchStage: any = { userId: new Types.ObjectId(userId) };

    if (startDate || endDate) {
      matchStage.date = {};
      if (startDate) matchStage.date.$gte = startDate;
      if (endDate) matchStage.date.$lte = endDate;
    }

    return this.transactionModel.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { categoryId: '$categoryId', type: '$type' },
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id.categoryId',
          foreignField: '_id',
          as: 'category'
        }
      },
      {
        $unwind: '$category'
      },
      {
        $project: {
          categoryId: '$_id.categoryId',
          type: '$_id.type',
          totalAmount: 1,
          count: 1,
          category: {
            name: '$category.name',
            color: '$category.color',
            icon: '$category.icon'
          }
        }
      }
    ]);
  }

  async getTotalsByType(userId: string, startDate?: Date, endDate?: Date) {
    const matchStage: any = { userId: new Types.ObjectId(userId) };

    if (startDate || endDate) {
      matchStage.date = {};
      if (startDate) matchStage.date.$gte = startDate;
      if (endDate) matchStage.date.$lte = endDate;
    }

    return this.transactionModel.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$type',
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);
  }

  async exportToCsv(filters: TransactionFilters, userId: string): Promise<string> {
    // Get transactions using existing findAll logic but without pagination
    const query: any = { userId: new Types.ObjectId(userId) };

    // Apply same filters as findAll method
    if (filters.categoryId) {
      query.categoryId = new Types.ObjectId(filters.categoryId);
    }

    if (filters.source) {
      query.source = filters.source;
    }

    if (filters.type) {
      if (filters.type === 'income') {
        query.amount = { $lt: 0 }; // Negative amounts are income in Plaid convention
      } else if (filters.type === 'expense') {
        query.amount = { $gt: 0 }; // Positive amounts are expenses
      }
    }

    if (filters.startDate || filters.endDate) {
      query.date = {};
      if (filters.startDate) query.date.$gte = filters.startDate;
      if (filters.endDate) query.date.$lte = filters.endDate;
    }

    if (filters.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: 'i' } },
        { merchantName: { $regex: filters.search, $options: 'i' } }
      ];
    }

    console.log('CSV Export query:', JSON.stringify(query, null, 2));

    const transactions = await this.transactionModel
      .find(query)
      .populate('categoryId', 'name type color icon')
      .sort({ [filters.sortBy]: filters.sortOrder === 'desc' ? -1 : 1 })
      .lean()
      .exec();

    console.log(`Found ${transactions.length} transactions for CSV export`);

    // CSV Headers
    const headers = ['Date', 'Name', 'Amount', 'Type', 'Category', 'Merchant', 'Source', 'Location', 'Notes'];

    // Convert transactions to CSV format
    const csvRows = [headers.join(',')];

    transactions.forEach((transaction: any) => {
      const categoryName = transaction.categoryId?.name || transaction.category?.[0] || 'Other';
      const locationString =
        transaction.location?.address ||
        (transaction.location
          ? [transaction.location.address, transaction.location.city, transaction.location.region]
              .filter(Boolean)
              .join(', ')
          : '');

      const row = [
        `"${new Date(transaction.date).toLocaleDateString()}"`,
        `"${(transaction.name || '').replace(/"/g, '""')}"`, // Escape quotes
        Math.abs(transaction.amount).toFixed(2),
        transaction.amount > 0 ? 'Expense' : 'Income',
        `"${categoryName.replace(/"/g, '""')}"`,
        `"${(transaction.merchantName || '').replace(/"/g, '""')}"`,
        transaction.source || 'manual',
        `"${locationString.replace(/"/g, '""')}"`,
        `"${(transaction.notes || '').replace(/"/g, '""')}"`
      ];

      csvRows.push(row.join(','));
    });

    return csvRows.join('\n');
  }
}
