import { InternalServerErrorException } from '@nestjs/common';
import { Queue } from 'bull';

// import { emailLogger } from '@/common/utils/logger.util';

export async function enqueueEmail(
  emailQueue: Queue,
  queueName: string,
  emailTitleLog: string,
  emailDetails: { to: string; templatePath: string; context: any }
): Promise<void> {
  const { to, templatePath, context } = emailDetails;

  try {
    await emailQueue.add(queueName, {
      to,
      templatePath,
      context
    });

    // emailLogger.info(`${emailTitleLog} email queued successfully`, { to, lang });
  } catch (error) {
    // emailLogger.error(`Failed to queue ${emailTitleLog} email`, { to, lang, error: error.message });
    throw new InternalServerErrorException(`Failed to queue ${emailTitleLog} email`);
  }
}
