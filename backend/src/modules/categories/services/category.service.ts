import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category, CategoryDocument, CategoryType } from '../schemas/category.schema';
import { CreateCategoryDto, UpdateCategoryDto, GetCategoriesDto } from '../dto';

export interface CategoryListResponse {
  categories: Category[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

@Injectable()
export class CategoryService {
  constructor(@InjectModel(Category.name) private readonly categoryModel: Model<CategoryDocument>) {}

  async create(createCategoryDto: CreateCategoryDto, userId: string): Promise<Category> {
    try {
      // Check if category with same name already exists for this user
      const existingCategory = await this.categoryModel.findOne({
        userId,
        name: createCategoryDto.name,
        type: createCategoryDto.type
      });

      if (existingCategory) {
        throw new ConflictException(
          `Category '${createCategoryDto.name}' already exists for ${createCategoryDto.type}`
        );
      }

      const category = new this.categoryModel({
        ...createCategoryDto,
        userId
      });

      const savedCategory = await category.save();
      const result = await this.categoryModel
        .findById(savedCategory._id)
        .populate('userId', 'email firstName lastName')
        .exec();

      if (!result) {
        throw new BadRequestException('Failed to retrieve created category');
      }

      return result;
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new BadRequestException('Failed to create category', error.message);
    }
  }

  async findAllByUser(userId: string, query: GetCategoriesDto): Promise<CategoryListResponse> {
    const { type, isActive, search, page = 1, limit = 20 } = query;

    // Build filter
    const filter: any = { userId };

    if (type) {
      filter.type = type;
    }

    if (isActive) {
      filter.isActive = isActive;
    }

    if (search) {
      filter.$or = [{ name: { $regex: search, $options: 'i' } }, { description: { $regex: search, $options: 'i' } }];
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Execute queries
    const [categories, totalItems] = await Promise.all([
      this.categoryModel
        .find(filter)
        .sort({ type: 1, sortOrder: 1, name: 1 })
        .skip(skip)
        .limit(limit)
        .populate('userId', 'email firstName lastName')
        .exec(),
      this.categoryModel.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(totalItems / limit);

    return {
      categories,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems,
        itemsPerPage: limit,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    };
  }

  async findOne(id: string, userId: string): Promise<Category> {
    const category = await this.categoryModel
      .findOne({ _id: id, userId })
      .populate('userId', 'email firstName lastName')
      .exec();

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto, userId: string): Promise<Category> {
    try {
      // Check if category exists
      const existingCategory = await this.categoryModel.findOne({ _id: id, userId });
      if (!existingCategory) {
        throw new NotFoundException('Category not found');
      }

      // Check for name conflicts if name is being updated
      if (updateCategoryDto.name && updateCategoryDto.name !== existingCategory.name) {
        const nameConflict = await this.categoryModel.findOne({
          userId,
          name: updateCategoryDto.name,
          type: updateCategoryDto.type || existingCategory.type,
          _id: { $ne: id }
        });

        if (nameConflict) {
          throw new ConflictException(
            `Category '${updateCategoryDto.name}' already exists for ${updateCategoryDto.type || existingCategory.type}`
          );
        }
      }

      const updatedCategory = await this.categoryModel
        .findOneAndUpdate({ _id: id, userId }, updateCategoryDto, { new: true, runValidators: true })
        .populate('userId', 'email firstName lastName')
        .exec();

      if (!updatedCategory) {
        throw new NotFoundException('Category not found after update');
      }

      return updatedCategory;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error;
      }
      throw new BadRequestException('Failed to update category');
    }
  }

  async remove(id: string, userId: string): Promise<{ message: string }> {
    const category = await this.categoryModel.findOne({ _id: id, userId });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    // Prevent deletion of default categories
    if (category.isDefault) {
      throw new BadRequestException('Cannot delete default categories');
    }

    await this.categoryModel.findOneAndDelete({ _id: id, userId });

    return { message: 'Category deleted successfully' };
  }

  async getStats(userId: string): Promise<any> {
    const stats = await this.categoryModel.aggregate([
      { $match: { userId: userId, isActive: true } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);

    const result = {
      total: 0,
      income: 0,
      expense: 0
    };

    stats.forEach((stat) => {
      result.total += stat.count;
      if (stat._id === CategoryType.INCOME) {
        result.income = stat.count;
      } else if (stat._id === CategoryType.EXPENSE) {
        result.expense = stat.count;
      }
    });

    return result;
  }

  async toggleStatus(id: string, userId: string): Promise<Category> {
    const category = await this.categoryModel.findOne({ _id: id, userId });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const updatedCategory = await this.categoryModel
      .findOneAndUpdate({ _id: id, userId }, { isActive: !category.isActive }, { new: true, runValidators: true })
      .populate('userId', 'email firstName lastName')
      .exec();

    if (!updatedCategory) {
      throw new NotFoundException('Category not found after update');
    }

    return updatedCategory;
  }

  async reorderCategories(userId: string, categoryIds: string[]): Promise<{ message: string }> {
    const bulkOps = categoryIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id, userId },
        update: { sortOrder: index }
      }
    }));

    await this.categoryModel.bulkWrite(bulkOps);

    return { message: 'Categories reordered successfully' };
  }
}
