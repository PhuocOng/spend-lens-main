import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { PlaidController } from './plaid.controller';
import { PlaidService } from './services/plaid.service';
import { BankConnection, BankConnectionSchema } from './schemas/bank-connection.schema';
import { Account, AccountSchema } from './schemas/account.schema';
import { Transaction, TransactionSchema } from '../transactions/schemas/transaction.schema';

@Module({
  imports: [
    ConfigModule,
    MongooseModule.forFeature([
      { name: BankConnection.name, schema: BankConnectionSchema },
      { name: Account.name, schema: AccountSchema },
      { name: Transaction.name, schema: TransactionSchema }
    ])
  ],
  controllers: [PlaidController],
  providers: [PlaidService],
  exports: [PlaidService]
})
export class PlaidModule {}
