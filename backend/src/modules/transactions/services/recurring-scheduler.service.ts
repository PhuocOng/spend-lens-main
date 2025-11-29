import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { RecurringDetectionService } from './recurring-detection.service';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../../users/schemas/user.schema';

@Injectable()
export class RecurringSchedulerService implements OnModuleInit {
  private readonly logger = new Logger(RecurringSchedulerService.name);
  private intervalId: NodeJS.Timeout | null = null;

  constructor(
    private readonly recurringDetectionService: RecurringDetectionService,
    @InjectModel(User.name) private userModel: Model<UserDocument>
  ) {}

  /**
   * Initialize the scheduler when the module starts
   */
  async onModuleInit() {
    this.logger.log('Initializing Recurring Expense Scheduler');

    // Run immediately on startup
    await this.runDetectionForAllUsers();

    // Schedule to run daily at 2 AM
    this.scheduleDailyDetection();
  }

  /**
   * Schedule daily detection at 2 AM
   */
  private scheduleDailyDetection() {
    // Calculate time until next 2 AM
    const now = new Date();
    const next2AM = new Date();
    next2AM.setHours(2, 0, 0, 0);

    if (now.getHours() >= 2) {
      // If it's already past 2 AM today, schedule for tomorrow
      next2AM.setDate(next2AM.getDate() + 1);
    }

    const timeUntilNext2AM = next2AM.getTime() - now.getTime();

    this.logger.log(`Scheduling next recurring detection at ${next2AM.toISOString()}`);

    // Schedule first run
    setTimeout(() => {
      this.runDetectionForAllUsers();

      // Then run every 24 hours
      this.intervalId = setInterval(
        () => {
          this.runDetectionForAllUsers();
        },
        24 * 60 * 60 * 1000
      ); // 24 hours
    }, timeUntilNext2AM);
  }

  /**
   * Run detection for all active users
   */
  async runDetectionForAllUsers() {
    this.logger.log('Starting scheduled recurring expense detection for all users');

    try {
      // Get all active users
      const users = await this.userModel.find({ isVerified: true }).select('_id').lean().exec();

      this.logger.log(`Found ${users.length} users to process`);

      let successCount = 0;
      let errorCount = 0;

      // Process each user
      for (const user of users) {
        try {
          await this.recurringDetectionService.detectRecurringExpenses(user._id.toString());
          successCount++;
        } catch (error) {
          this.logger.error(`Error detecting recurring expenses for user ${user._id}:`, error);
          errorCount++;
        }
      }

      this.logger.log(`Completed scheduled recurring detection. Success: ${successCount}, Errors: ${errorCount}`);
    } catch (error) {
      this.logger.error('Error running scheduled recurring detection:', error);
    }
  }

  /**
   * Manually trigger detection (useful for testing or manual triggers)
   */
  async triggerManualDetection() {
    this.logger.log('Manual recurring detection triggered');
    await this.runDetectionForAllUsers();
  }

  /**
   * Clean up on module destroy
   */
  onModuleDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.logger.log('Recurring expense scheduler stopped');
    }
  }
}
