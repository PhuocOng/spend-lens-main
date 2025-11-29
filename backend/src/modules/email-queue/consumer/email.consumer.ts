import { Process, Processor } from '@nestjs/bull';
import { MailerService } from '@nestjs-modules/mailer';
import { Job } from 'bull';

import { IEmailContext } from '@/shared/types/index.e';

@Processor('email')
export class EmailsConsumer {
  constructor(private mailerService: MailerService) {}

  private async sendEmail(
    job: Job<{ to: string; templatePath: string; lang: string; context: IEmailContext }>,
    subject: string,
    emailType: string
  ): Promise<void> {
    const { to, templatePath, lang, context } = job.data;

    try {
      await this.mailerService.sendMail({
        to,
        subject,
        template: templatePath,
        context
      });

      // emailLogger.info(`${emailType} sent successfully`, { to, lang, subject });
    } catch (error) {
      if (job.attemptsMade < (job.opts.attempts || 1)) {
        // emailLogger.warn(`${emailType} send failed, retrying...`, { to, lang, error: error.message });
        throw new Error(`Failed to send ${emailType}. Retrying...`);
      } else {
        // emailLogger.error(`Failed to send ${emailType}`, { to, lang, error: error.message });
        throw error;
      }
    }
  }

  @Process('sendVerifyAccountOtpEmailQueue')
  async sendVerifyAccountOtpEmail(
    job: Job<{ to: string; templatePath: string; lang: string; context: IEmailContext }>
  ): Promise<void> {
    const subject = 'Verify Your SpendLens Account - OTP Code';
    await this.sendEmail(job, subject, 'Verify Account OTP email');
  }
}
