import { queueConfig } from '@/config/queue.config';
import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { EmailsConsumer } from './consumer/email.consumer';

@Module({
  imports: [
    BullModule.forRootAsync(queueConfig),
    BullModule.registerQueue({
      name: 'email',
      defaultJobOptions: {
        attempts: 5, // Try 5 times if it fails
        backoff: {
          type: 'exponential', // Exponential backoff strategy
          delay: 1000 // Initial delay of 1 second
        }
      }
    })
  ],
  controllers: [],
  providers: [EmailsConsumer],
  exports: [BullModule]
})
export class EmailQueueModule {}
