import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { DatabaseSeederService } from './database-seeder.service';

@Injectable()
export class DatabaseInitService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseInitService.name);

  constructor(
    @InjectConnection() private connection: Connection,
    private databaseSeederService: DatabaseSeederService
  ) {}

  async onModuleInit() {
    // Skip initialization if running seeder
    if (process.env.SKIP_DB_INIT === 'true') {
      this.logger.log('⏭️  Skipping database initialization (SKIP_DB_INIT=true)');
      return;
    }

    // Add a small delay to ensure Mongoose is fully initialized
    setTimeout(() => {
      this.initializeDatabase();
    }, 1000);
  }

  private async initializeDatabase() {
    try {
      this.logger.log('🔄 Initializing MongoDB database with Mongoose...');

      if (this.connection.readyState === 1) {
        this.logger.log('✅ MongoDB connection is active');

        // Get database name
        const databaseName = this.connection.name;
        this.logger.log(`📊 Connected to database: ${databaseName}`);
        this.logger.log(`📊 MongoDB URI configured: ${process.env.MONGODB_URI ? 'Yes' : 'No'}`);

        // Get and display collections
        await this.verifyCollections();

        // Create a test user to ensure the users collection is created
        this.logger.log('🌱 Creating test data to initialize collections...');
        await this.databaseSeederService.createTestUser();

        // Check collections again after creating test data
        await this.verifyCollections();

        this.logger.log('✅ Database initialization completed!');
      } else {
        this.logger.warn('⚠️  Database connection not ready');
      }
    } catch (error) {
      this.logger.error('❌ Database initialization failed:', error.message);
    }
  }

  private async verifyCollections() {
    try {
      if (!this.connection.db) {
        this.logger.warn('⚠️  Database instance not available');
        return;
      }

      const collections = await this.connection.db.listCollections().toArray();
      this.logger.log(`📊 Current collections in database: ${collections.length}`);

      if (collections.length > 0) {
        collections.forEach((collection) => {
          this.logger.log(`  📄 ${collection.name}`);
        });
      } else {
        this.logger.log('💡 No collections exist yet. Collections will be created automatically when you insert data.');
      }
    } catch (error) {
      this.logger.warn('⚠️  Could not list collections:', error.message);
    }
  }
}
