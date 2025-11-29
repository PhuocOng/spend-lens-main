import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Transform } from 'class-transformer';

export type AccessTokenDocument = AccessToken & Document;

@Schema({
  collection: 'access_tokens',
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
})
export class AccessToken {
  @Transform(({ value }) => value.toString())
  _id: Types.ObjectId;

  @Transform(({ value }) => value.toString())
  id: string;

  @Prop({ required: true, unique: true, type: String })
  value: string;

  @Prop({ default: false, type: Boolean })
  revoked: boolean;

  @Prop({ type: Types.ObjectId, ref: 'RefreshToken', required: true })
  refreshToken: Types.ObjectId;

  @Prop({ required: true, type: Date })
  expiredAt: Date;

  created_at?: Date;
  updated_at?: Date;
}

export const AccessTokenSchema = SchemaFactory.createForClass(AccessToken);

// Add virtual for id
AccessTokenSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

// Ensure virtual fields are serialised
AccessTokenSchema.set('toJSON', {
  virtuals: true,
  transform: function (doc: any, ret: any) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

// Add indexes
AccessTokenSchema.index({ value: 1 }, { unique: true });
AccessTokenSchema.index({ refreshToken: 1 });
AccessTokenSchema.index({ expiredAt: 1 });
