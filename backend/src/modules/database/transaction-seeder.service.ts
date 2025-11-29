import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Connection, Types } from 'mongoose';
import { InjectConnection } from '@nestjs/mongoose';
import { Transaction, TransactionDocument } from '../transactions/schemas/transaction.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { Category, CategoryDocument } from '../categories/schemas/category.schema';
import { AccessToken, AccessTokenDocument } from '../auth/schemas/access-token.schema';
import { RefreshToken, RefreshTokenDocument } from '../auth/schemas/refresh-token.schema';
import { BcryptService } from '../auth/services/bcrypt.service';

@Injectable()
export class TransactionSeederService {
  private readonly logger = new Logger(TransactionSeederService.name);
  private readonly bcryptService: BcryptService = new BcryptService();

  constructor(
    @InjectConnection() private connection: Connection,
    @InjectModel(Transaction.name) private transactionModel: Model<TransactionDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
    @InjectModel(AccessToken.name) private accessTokenModel: Model<AccessTokenDocument>,
    @InjectModel(RefreshToken.name) private refreshTokenModel: Model<RefreshTokenDocument>
  ) {}

  /**
   * Drop all collections and recreate them
   */
  async dropCollections() {
    try {
      this.logger.log('🗑️  Dropping all collections...');

      if (!this.connection.db) {
        throw new Error('Database connection not established');
      }

      const collections = await this.connection.db.collections();

      for (const collection of collections) {
        await collection.drop();
        this.logger.log(`   ✅ Dropped collection: ${collection.collectionName}`);
      }

      this.logger.log('✅ All collections dropped successfully');
    } catch (error) {
      this.logger.error('❌ Failed to drop collections:', error.message);
      throw error;
    }
  }

  /**
   * Create indexes for all models
   * Note: We initialize models to let Mongoose create collections with proper indexes
   */
  async createIndexes() {
    this.logger.log('📊 Initializing models and creating indexes...');

    try {
      // Initialize all models - this ensures collections are created with proper indexes
      // Even if no documents exist yet
      await Promise.all([
        this.userModel.init(),
        this.categoryModel.init(),
        this.transactionModel.init(),
        this.accessTokenModel.init(),
        this.refreshTokenModel.init()
      ]);

      this.logger.log('✅ All collections initialized with indexes');
    } catch (error) {
      // If initialization fails, it's likely because collections already exist
      // which is fine - indexes will be created when documents are saved
      this.logger.log('ℹ️  Models already initialized or indexes exist');
    }
  }

  /**
   * Seed test user
   */
  async seedTestUser(): Promise<UserDocument> {
    try {
      this.logger.log('👤 Seeding test user...');

      const hashedPassword = await this.bcryptService.hash('Test@1234');

      const testUser = new this.userModel({
        email: 'test@spendlens.com',
        password: hashedPassword,
        firstName: 'John',
        lastName: 'Doe',
        isVerified: true
      });

      const savedUser = await testUser.save();
      this.logger.log('✅ Test user created successfully');

      return savedUser;
    } catch (error) {
      this.logger.error('❌ Failed to create test user:', error.message);
      throw error;
    }
  }

  /**
   * Seed categories
   */
  async seedCategories(userId: string): Promise<any[]> {
    try {
      this.logger.log('🏷️  Seeding categories...');

      const categories = [
        { name: 'Groceries', type: 'expense', color: '#10B981', icon: '🛒', userId },
        { name: 'Rent', type: 'expense', color: '#3B82F6', icon: '🏠', userId },
        { name: 'Utilities', type: 'expense', color: '#F59E0B', icon: '⚡', userId },
        { name: 'Transportation', type: 'expense', color: '#8B5CF6', icon: '🚗', userId },
        { name: 'Entertainment', type: 'expense', color: '#EC4899', icon: '🎬', userId },
        { name: 'Dining', type: 'expense', color: '#EF4444', icon: '🍽️', userId },
        { name: 'Healthcare', type: 'expense', color: '#14B8A6', icon: '💊', userId },
        { name: 'Gym Membership', type: 'expense', color: '#F97316', icon: '💪', userId },
        { name: 'Subscription', type: 'expense', color: '#6366F1', icon: '📱', userId },
        { name: 'Salary', type: 'income', color: '#059669', icon: '💰', userId }
      ];

      const savedCategories = await this.categoryModel.insertMany(categories);
      this.logger.log(`✅ Created ${savedCategories.length} categories`);

      return savedCategories;
    } catch (error) {
      this.logger.error('❌ Failed to create categories:', error.message);
      throw error;
    }
  }

  /**
   * Seed transactions with recurring patterns
   */
  async seedTransactions(userId: string, categories: any[]) {
    try {
      this.logger.log('💳 Seeding transactions with recurring patterns...');

      const transactions: any[] = [];
      const today = new Date();

      // Convert userId string to ObjectId for proper MongoDB queries
      const userObjectId = new Types.ObjectId(userId);

      // Find specific categories
      const rentCategory = categories.find((c) => c.name === 'Rent');
      const gymCategory = categories.find((c) => c.name === 'Gym Membership');
      const subscriptionCategory = categories.find((c) => c.name === 'Subscription');
      const groceriesCategory = categories.find((c) => c.name === 'Groceries');
      const utilitiesCategory = categories.find((c) => c.name === 'Utilities');

      // Pattern 1: Monthly Rent (should be detected as recurring)
      // 6 months of rent payments, similar amount, ~30 days apart
      for (let i = 0; i < 6; i++) {
        const date = new Date(today);
        date.setMonth(today.getMonth() - i);
        date.setDate(1); // First of each month

        transactions.push({
          userId: userObjectId,
          categoryId: rentCategory?._id,
          name: 'Rent Payment',
          merchantName: 'Landlord Properties LLC',
          amount: 1500 + (Math.random() * 20 - 10), // 1490-1510 (within 5% tolerance)
          date,
          type: 'expense',
          source: 'manual',
          isRecurring: false // Will be detected by our algorithm
        });
      }

      // Pattern 2: Gym Membership (should be detected as recurring)
      // 5 months of gym payments
      for (let i = 0; i < 5; i++) {
        const date = new Date(today);
        date.setMonth(today.getMonth() - i);
        date.setDate(15); // 15th of each month

        transactions.push({
          userId: userObjectId,
          categoryId: gymCategory?._id,
          name: 'Monthly Membership',
          merchantName: 'FitZone Gym',
          amount: 49.99 + (Math.random() * 2 - 1), // 48.99-50.99
          date,
          type: 'expense',
          source: 'manual',
          isRecurring: false
        });
      }

      // Pattern 3: Netflix Subscription (should be detected as recurring)
      // 8 months of Netflix
      for (let i = 0; i < 8; i++) {
        const date = new Date(today);
        date.setMonth(today.getMonth() - i);
        date.setDate(20); // 20th of each month

        transactions.push({
          userId: userObjectId,
          categoryId: subscriptionCategory?._id,
          name: 'Streaming Service',
          merchantName: 'Netflix',
          amount: 15.99, // Exact same amount
          date,
          type: 'expense',
          source: 'manual',
          isRecurring: false
        });
      }

      // Pattern 4: Electricity Bill (should be detected as recurring)
      // 4 months of electricity
      for (let i = 0; i < 4; i++) {
        const date = new Date(today);
        date.setMonth(today.getMonth() - i);
        date.setDate(5); // 5th of each month

        transactions.push({
          userId: userObjectId,
          categoryId: utilitiesCategory?._id,
          name: 'Electric Bill',
          merchantName: 'City Power Company',
          amount: 85 + Math.random() * 15, // 85-100 (seasonal variation)
          date,
          type: 'expense',
          source: 'manual',
          isRecurring: false
        });
      }

      // Pattern 5: Spotify (should be detected as recurring)
      // 7 months of Spotify
      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setMonth(today.getMonth() - i);
        date.setDate(10); // 10th of each month

        transactions.push({
          userId: userObjectId,
          categoryId: subscriptionCategory?._id,
          name: 'Music Subscription',
          merchantName: 'Spotify',
          amount: 9.99,
          date,
          type: 'expense',
          source: 'manual',
          isRecurring: false
        });
      }

      // Non-recurring transactions (for contrast)
      // Random grocery shopping
      const groceryStores = ['Walmart', 'Target', 'Whole Foods', 'Trader Joes'];
      for (let i = 0; i < 20; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - Math.floor(Math.random() * 180)); // Random within 6 months

        transactions.push({
          userId: userObjectId,
          categoryId: groceriesCategory?._id,
          name: 'Grocery Shopping',
          merchantName: groceryStores[Math.floor(Math.random() * groceryStores.length)],
          amount: Math.random() * 150 + 30, // 30-180
          date,
          type: 'expense',
          source: 'manual',
          isRecurring: false
        });
      }

      // Random dining transactions
      const restaurants = ['Chipotle', 'Panera Bread', 'Olive Garden', 'Local Diner'];
      for (let i = 0; i < 15; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - Math.floor(Math.random() * 180));

        const diningCategory = categories.find((c) => c.name === 'Dining');
        transactions.push({
          userId: userObjectId,
          categoryId: diningCategory?._id,
          name: 'Dining Out',
          merchantName: restaurants[Math.floor(Math.random() * restaurants.length)],
          amount: Math.random() * 80 + 15, // 15-95
          date,
          type: 'expense',
          source: 'manual',
          isRecurring: false
        });
      }

      // Insert all transactions
      const savedTransactions = await this.transactionModel.insertMany(transactions);
      this.logger.log(`✅ Created ${savedTransactions.length} transactions`);
      this.logger.log(`   📊 Expected recurring patterns: 5 groups (Rent, Gym, Netflix, Electricity, Spotify)`);

      return savedTransactions;
    } catch (error) {
      this.logger.error('❌ Failed to create transactions:', error.message);
      throw error;
    }
  }

  /**
   * Run full seeding process
   */
  async runFullSeed() {
    try {
      this.logger.log('🌱 Starting full database seeding...\n');

      // Step 1: Drop collections
      await this.dropCollections();

      // Step 2: Create indexes
      await this.createIndexes();

      // Step 3: Seed user
      const user = await this.seedTestUser();

      // Step 4: Seed categories
      const categories = await this.seedCategories(user._id.toString());

      // Step 5: Seed transactions
      await this.seedTransactions(user._id.toString(), categories);

      this.logger.log('\n✨ Database seeding completed successfully!');
      this.logger.log('\n📝 Test User Credentials:');
      this.logger.log('   Email: test@spendlens.com');
      this.logger.log('   Password: Test@1234');
      this.logger.log('\n💡 Next steps:');
      this.logger.log('   1. Run recurring detection: POST /transactions/recurring/detect');
      this.logger.log('   2. View results on dashboard or: GET /transactions/recurring/groups\n');
    } catch (error) {
      this.logger.error('❌ Seeding failed:', error.message);
      throw error;
    }
  }
}
