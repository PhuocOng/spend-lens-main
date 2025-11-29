import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from '../../users/schemas/user.schema';

export type CategoryDocument = Category & Document;

export enum CategoryType {
  INCOME = 'income',
  EXPENSE = 'expense'
}

@Schema({
  timestamps: true,
  collection: 'categories'
})
export class Category {
  @Prop({
    required: true,
    trim: true,
    maxlength: 50
  })
  name: string;

  @Prop({
    trim: true,
    maxlength: 200
  })
  description?: string;

  @Prop({
    required: true,
    match: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
    default: '#3B82F6'
  })
  color: string;

  @Prop({
    trim: true,
    maxlength: 50
  })
  icon?: string;

  @Prop({
    required: true,
    enum: CategoryType,
    type: String
  })
  type: CategoryType;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true
  })
  userId: User;

  @Prop({
    default: true
  })
  isActive: boolean;

  @Prop({
    default: false
  })
  isDefault: boolean;

  @Prop({
    default: 0
  })
  sortOrder: number;

  createdAt?: Date;
  updatedAt?: Date;
}

export const CategorySchema = SchemaFactory.createForClass(Category);

// Indexes for better performance
CategorySchema.index({ userId: 1, type: 1 });
CategorySchema.index({ userId: 1, name: 1 }, { unique: true });
CategorySchema.index({ userId: 1, isActive: 1 });
CategorySchema.index({ userId: 1, sortOrder: 1 });
