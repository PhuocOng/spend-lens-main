import { emailConfig } from '@/config/email.config';
import { MailerModule } from '@nestjs-modules/mailer';
import { Module } from '@nestjs/common';
import { EmailQueueModule } from '../email-queue/email-queue.module';
import { EmailsService } from './services/email.service';

@Module({
  imports: [MailerModule.forRootAsync(emailConfig), EmailQueueModule],
  controllers: [],
  providers: [EmailsService],
  exports: [EmailsService]
})
export class EmailsModule {}
