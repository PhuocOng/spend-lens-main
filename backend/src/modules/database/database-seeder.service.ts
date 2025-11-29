import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../users/schemas/user.schema';
import { BcryptService } from '../auth/services/bcrypt.service';

@Injectable()
export class DatabaseSeederService {
  private readonly logger = new Logger(DatabaseSeederService.name);
  private readonly bcryptService: BcryptService = new BcryptService();

  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async createTestUser() {
    try {
      // Check if test user already exists
      const existingUser = await this.userModel.findOne({ email: 'test@example.com' });

      if (existingUser) {
        this.logger.log('✅ Test user already exists');
        return existingUser;
      }

      // Hash password before creating user
      const hashedPassword = await this.bcryptService.hash('password123');

      // Create a test user to ensure collection is created
      const testUser = new this.userModel({
        email: 'test@example.com',
        password: hashedPassword,
        firstName: 'Test',
        lastName: 'User'
      });

      const savedUser = await testUser.save();
      this.logger.log('✅ Test user created successfully - Collection should now exist in MongoDB Atlas');

      return savedUser;
    } catch (error) {
      this.logger.error('❌ Failed to create test user:', error.message);
    }
  }
}
