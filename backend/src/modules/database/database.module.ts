import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import { DatabaseSeederService } from './database-seeder.service';
import { TransactionSeederService } from './transaction-seeder.service';
import { RefreshToken, RefreshTokenSchema } from '../auth/schemas/refresh-token.schema';

import { User, UserSchema } from '../users/schemas/user.schema';
import { AccessToken, AccessTokenSchema } from '../auth/schemas/access-token.schema';
import { Transaction, TransactionSchema } from '../transactions/schemas/transaction.schema';
import { Category, CategorySchema } from '../categories/schemas/category.schema';
import { DatabaseInitService } from './mongoose-init.service';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI')
      }),
      inject: [ConfigService]
    }),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: RefreshToken.name, schema: RefreshTokenSchema },
      { name: AccessToken.name, schema: AccessTokenSchema },
      { name: Transaction.name, schema: TransactionSchema },
      { name: Category.name, schema: CategorySchema }
    ])
  ],
  providers: [DatabaseInitService, DatabaseSeederService, TransactionSeederService],
  exports: [DatabaseInitService, DatabaseSeederService, TransactionSeederService, MongooseModule]
})
export class DatabaseModule {}
