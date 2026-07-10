import { Injectable } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { GetCategoriesDto } from './dto/get-categories.dto';
import { CreateCategoryCommand } from './commands/create-category/create-category.command';
import { UpdateCategoryCommand } from './commands/update-category/update-category.command';
import { DeleteCategoryCommand } from './commands/delete-category/delete-category.command';
import { GetCategoriesQuery } from './queries/get-categories/get-categories.query';
import { GetCategoryByIdQuery } from './queries/get-category-by-id/get-category-by-id.query';

@Injectable()
export class CategoriesService {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  createCategory(dto: CreateCategoryDto) {
    return this.commandBus.execute(new CreateCategoryCommand(dto));
  }

  getCategories(dto: GetCategoriesDto) {
    return this.queryBus.execute(new GetCategoriesQuery(dto));
  }

  getCategoryById(id: string) {
    return this.queryBus.execute(new GetCategoryByIdQuery(id));
  }

  updateCategory(id: string, dto: UpdateCategoryDto) {
    return this.commandBus.execute(new UpdateCategoryCommand(id, dto));
  }

  deleteCategory(id: string) {
    return this.commandBus.execute(new DeleteCategoryCommand(id));
  }
}
