import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Category } from '../../categories/schemas/category.schema';

export type TransactionDocument = Transaction & Document;

export enum TransactionSource {
  MANUAL = 'manual',
  PLAID = 'plaid'
}

@Schema({
  timestamps: true,
  toJSON: {
    transform: function (doc, ret: any) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
})
export class Transaction {
  // Core transaction fields (both manual and Plaid)
  @Prop({ required: true })
  amount: number; // Positive values when money goes out, negative when money comes in (Plaid convention)

  @Prop({ required: true })
  name: string; // Description/name of transaction

  @Prop({ type: Date, required: true })
  date: Date;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: String, enum: TransactionSource, default: TransactionSource.MANUAL })
  source: TransactionSource;

  // Category relationship
  @Prop({ type: Types.ObjectId, ref: 'Category', required: false })
  categoryId?: Types.ObjectId;

  // Plaid-specific fields (only for synced transactions)
  @Prop({ type: String, sparse: true }) // Plaid's unique transaction ID (unique constraint handled by index)
  transactionId?: string;

  @Prop({ type: String, sparse: true })
  itemId?: string; // Plaid item ID

  @Prop({ type: String, sparse: true })
  accountId?: string; // Plaid account ID

  @Prop({ type: String })
  isoCurrencyCode?: string;

  @Prop({ type: String })
  unofficialCurrencyCode?: string;

  @Prop({ type: [String] })
  category?: string[]; // Plaid's category array

  @Prop({ type: String })
  plaidCategoryId?: string; // Plaid's category ID

  @Prop({ type: String, enum: ['income', 'expense'] })
  type?: 'income' | 'expense'; // Transaction type for manual transactions, or derived for Plaid

  @Prop({ type: String })
  subtype?: string; // Plaid transaction subtype

  @Prop({ type: String })
  merchantName?: string;

  @Prop({ type: String })
  paymentChannel?: string; // online, in store, atm, other

  @Prop({
    type: {
      address: String,
      city: String,
      region: String,
      postalCode: String,
      country: String,
      lat: Number,
      lon: Number,
      storeNumber: String
    },
    required: false
  })
  location?: {
    address?: string;
    city?: string;
    region?: string;
    postalCode?: string;
    country?: string;
    lat?: number;
    lon?: number;
    storeNumber?: string;
  };

  @Prop({
    type: {
      referenceNumber: String,
      ppdId: String,
      payee: String,
      byOrderOf: String,
      payer: String,
      paymentMethod: String,
      paymentProcessor: String,
      reason: String
    },
    required: false
  })
  paymentMeta?: {
    referenceNumber?: string;
    ppdId?: string;
    payee?: string;
    byOrderOf?: string;
    payer?: string;
    paymentMethod?: string;
    paymentProcessor?: string;
    reason?: string;
  };

  @Prop({ type: String })
  accountOwner?: string;

  @Prop({ type: Boolean, default: false })
  isPending?: boolean;

  @Prop({
    type: {
      primary: String,
      detailed: String
    },
    required: false
  })
  personalFinanceCategory?: {
    primary?: string;
    detailed?: string;
  };

  // Manual transaction specific fields
  @Prop({ type: String })
  notes?: string; // User notes for manual transactions

  // Recurring expense detection
  @Prop({ type: Boolean, default: false })
  isRecurring?: boolean; // Flag for recurring transactions

  @Prop({ type: String })
  recurringGroupId?: string; // Group ID for related recurring transactions

  // Populated fields
  category_info?: Category;

  createdAt?: Date;
  updatedAt?: Date;
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);

// Create indexes for better query performance
TransactionSchema.index({ userId: 1, date: -1 });
TransactionSchema.index({ categoryId: 1 });
TransactionSchema.index({ transactionId: 1 }, { sparse: true, unique: true }); // Sparse index only for non-null values
TransactionSchema.index({ type: 1 });
TransactionSchema.index({ source: 1 });
TransactionSchema.index({ isRecurring: 1 });
TransactionSchema.index({ recurringGroupId: 1 });
TransactionSchema.index({ userId: 1, merchantName: 1, date: -1 }); // For recurring detection
