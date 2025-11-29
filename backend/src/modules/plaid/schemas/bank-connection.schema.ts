import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type BankConnectionDocument = BankConnection & Document;

@Schema({ timestamps: true, collection: 'bank_connections' })
export class BankConnection {
  @Prop({ required: true })
  userId: string;

  @Prop({ required: true, unique: true })
  itemId: string;

  @Prop({ required: true })
  accessToken: string; // Encrypted

  @Prop()
  institutionId: string;

  @Prop()
  institutionName: string;

  @Prop({
    required: true,
    enum: ['connected', 'login_required', 'error', 'disconnected'],
    default: 'connected'
  })
  status: string;

  @Prop()
  cursor: string; // For transaction sync

  @Prop()
  lastSynced: Date;

  @Prop({
    type: {
      code: String,
      message: String,
      timestamp: Date
    },
    required: false
  })
  errorDetails?: {
    code: string;
    message: string;
    timestamp: Date;
  };
}

export const BankConnectionSchema = SchemaFactory.createForClass(BankConnection);
