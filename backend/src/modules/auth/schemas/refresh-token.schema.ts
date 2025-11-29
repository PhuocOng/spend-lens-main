import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Transform } from 'class-transformer';

export type RefreshTokenDocument = RefreshToken & Document;

@Schema({
  collection: 'refresh_tokens',
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
})
export class RefreshToken {
  @Transform(({ value }) => value.toString())
  _id: Types.ObjectId;

  @Transform(({ value }) => value.toString())
  id: string;

  @Prop({ required: true, unique: true, type: String })
  value: string;

  @Prop({ default: false, type: Boolean })
  revoked: boolean;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  user: Types.ObjectId;

  @Prop({ required: true, type: Date })
  expiredAt: Date;

  created_at?: Date;
  updated_at?: Date;
}

export const RefreshTokenSchema = SchemaFactory.createForClass(RefreshToken);

// Add virtual for id
RefreshTokenSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

// Ensure virtual fields are serialised
RefreshTokenSchema.set('toJSON', {
  virtuals: true,
  transform: function (doc: any, ret: any) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

// Add indexes
RefreshTokenSchema.index({ value: 1 }, { unique: true });
RefreshTokenSchema.index({ user: 1 });
RefreshTokenSchema.index({ expiredAt: 1 });
