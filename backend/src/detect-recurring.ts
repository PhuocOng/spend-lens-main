import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { RecurringDetectionService } from './modules/transactions/services/recurring-detection.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const detectionService = app.get(RecurringDetectionService);

  console.log('🔍 Running recurring expense detection for all users...\n');

  try {
    // Get all users and run detection
    // For now, we'll need to pass a userId from command line or get from DB
    const userId = process.argv[2];

    if (!userId) {
      console.error('❌ Please provide a userId as argument');
      console.log('Usage: pnpm run detect-recurring <userId>');
      await app.close();
      process.exit(1);
    }

    await detectionService.detectRecurringExpenses(userId);

    console.log('\n✨ Detection completed successfully!');
    console.log('\n💡 View results:');
    console.log('   - On dashboard');
    console.log('   - GET /transactions/recurring/groups');

    await app.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Detection failed:', error);
    await app.close();
    process.exit(1);
  }
}

bootstrap();
