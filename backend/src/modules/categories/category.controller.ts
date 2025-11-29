import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  ValidationPipe
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CategoryService } from './services/category.service';
import { CreateCategoryDto, UpdateCategoryDto, GetCategoriesDto } from './dto';
import { CurrentUser } from '../../common/decorators';

@Controller('categories')
@UseGuards(AuthGuard('jwt'))
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true
      })
    )
    createCategoryDto: CreateCategoryDto,
    @CurrentUser('_id') userId: string
  ) {
    return this.categoryService.create(createCategoryDto, userId.toString());
  }

  @Get()
  async findAll(@Query(ValidationPipe) query: GetCategoriesDto, @CurrentUser('_id') userId: string) {
    return this.categoryService.findAllByUser(userId.toString(), query);
  }

  @Get('stats')
  async getStats(@CurrentUser('_id') userId: string) {
    return this.categoryService.getStats(userId.toString());
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @CurrentUser('_id') userId: string) {
    return this.categoryService.findOne(id, userId.toString());
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateCategoryDto: UpdateCategoryDto,
    @CurrentUser('_id') userId: string
  ) {
    return this.categoryService.update(id, updateCategoryDto, userId.toString());
  }

  @Patch(':id/toggle')
  @HttpCode(HttpStatus.OK)
  async toggleStatus(@Param('id') id: string, @CurrentUser('_id') userId: string) {
    return this.categoryService.toggleStatus(id, userId.toString());
  }

  @Post('reorder')
  @HttpCode(HttpStatus.OK)
  async reorderCategories(@Body('categoryIds') categoryIds: string[], @CurrentUser('_id') userId: string) {
    return this.categoryService.reorderCategories(userId.toString(), categoryIds);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: string, @CurrentUser('_id') userId: string) {
    return this.categoryService.remove(id, userId.toString());
  }
}
