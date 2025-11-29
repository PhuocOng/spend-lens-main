import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type AccountDocument = Account & Document;

@Schema({ timestamps: true })
export class Account {
  @Prop({ required: true })
  accountId: string;

  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  itemId: string;

  @Prop({ required: true })
  name: string;

  @Prop()
  officialName: string;

  @Prop({ required: true })
  type: string; // depository, credit, loan, investment, etc.

  @Prop()
  subtype: string; // checking, savings, credit card, etc.

  @Prop()
  currentBalance: number;

  @Prop()
  availableBalance: number;

  @Prop()
  isoCurrencyCode: string;

  @Prop()
  unofficialCurrencyCode: string;

  @Prop()
  mask: string; // Last 4 digits

  @Prop({ default: true })
  isActive: boolean;
}

export const AccountSchema = SchemaFactory.createForClass(Account);
