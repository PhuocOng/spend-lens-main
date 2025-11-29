import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bull';

// import { IContractExpiryNotificationEmailContext, IRequestNotificationEmailInfo } from '@/common/types/index.e';
import { enqueueEmail } from '@/common/utils/email.util';
import { User } from '@/modules/users/schemas/user.schema';

@Injectable()
export class EmailsService {
  constructor(
    @InjectQueue('email') private readonly emailQueue: Queue,

    private readonly configService: ConfigService
  ) {}

  async sendVerifyAccountOtpEmail(user: User, otpCode: string): Promise<void> {
    const templatePath = `verify-account-otp`;
    const context = {
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      otpCode
    };

    await enqueueEmail(this.emailQueue, 'sendVerifyAccountOtpEmailQueue', 'Verify your account - OTP', {
      to: user.email,
      templatePath,
      context
    });
  }
}
