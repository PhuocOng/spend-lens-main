import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TransactionsController } from './transactions.controller';
import { TransactionService } from './services/transaction.service';
import { RecurringDetectionService } from './services/recurring-detection.service';
import { RecurringSchedulerService } from './services/recurring-scheduler.service';
import { Transaction, TransactionSchema } from './schemas/transaction.schema';
import { User, UserSchema } from '../users/schemas/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Transaction.name, schema: TransactionSchema },
      { name: User.name, schema: UserSchema }
    ])
  ],
  controllers: [TransactionsController],
  providers: [TransactionService, RecurringDetectionService, RecurringSchedulerService],
  exports: [TransactionService, RecurringDetectionService]
})
export class TransactionsModule {}
