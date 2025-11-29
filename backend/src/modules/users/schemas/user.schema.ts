import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Exclude, Transform } from 'class-transformer';
import { EUserStatus } from '@/common/enums/user.enum';

export type UserDocument = User & Document;

@Schema({
  collection: 'users',
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
})
export class User {
  @Transform(({ value }) => value.toString())
  _id: Types.ObjectId;

  @Transform(({ value }) => value.toString())
  id: string;

  @Prop({ required: true, unique: true, type: String })
  email: string;

  @Prop({ required: true, type: String })
  @Exclude() // Exclude from serialization for security
  password: string;

  @Prop({ required: true, type: String })
  firstName: string;

  @Prop({ required: true, type: String })
  lastName: string;

  @Prop({
    type: String,
    enum: EUserStatus,
    default: EUserStatus.INACTIVE
  })
  status: EUserStatus;

  @Exclude()
  created_at?: Date;

  @Exclude()
  updated_at?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Add virtual for id
UserSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

// Ensure virtual fields are serialised
UserSchema.set('toJSON', {
  virtuals: true,
  transform: function (doc: any, ret: any) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    delete ret.created_at;
    delete ret.updated_at;
    return ret;
  }
});
