import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

import { jwtConfig } from './config/jwt.config';
import { globalConfig } from './config/global.config';
import { DatabaseModule } from './modules/database/database.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { RedisModule } from './modules/redis/redis.module';
import { EmailsModule } from './modules/emails/emails.module';
import { EmailQueueModule } from './modules/email-queue/email-queue.module';
import { PlaidModule } from './modules/plaid/plaid.module';
import { CategoryModule } from './modules/categories/category.module';
import { TransactionsModule } from './modules/transactions/transactions.module';

@Module({
  imports: [
    ConfigModule.forRoot(globalConfig),
    // Rate limiting configuration
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // Time window in milliseconds (60 seconds)
        limit: 10 // Maximum number of requests per ttl
      }
    ]),
    DatabaseModule,
    JwtModule.registerAsync(jwtConfig),
    UsersModule,
    AuthModule,
    RedisModule,
    EmailsModule,
    EmailQueueModule,
    PlaidModule,
    CategoryModule,
    TransactionsModule
  ],
  controllers: [],
  providers: [
    // Apply throttler guard globally
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard
    }
  ]
})
export class AppModule {}
