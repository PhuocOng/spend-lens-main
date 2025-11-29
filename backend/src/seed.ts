import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { TransactionSeederService } from './modules/database/transaction-seeder.service';

async function bootstrap() {
  // Skip database initialization to avoid conflicts
  process.env.SKIP_DB_INIT = 'true';

  const app = await NestFactory.createApplicationContext(AppModule);

  const seeder = app.get(TransactionSeederService);

  try {
    await seeder.runFullSeed();
    await app.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    await app.close();
    process.exit(1);
  }
}

bootstrap();
