import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { CategoriesService } from './categories.service';
import { CategoriesController } from './categories.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { CreateCategoryHandler } from './commands/create-category/create-category.handler';
import { UpdateCategoryHandler } from './commands/update-category/update-category.handler';
import { DeleteCategoryHandler } from './commands/delete-category/delete-category.handler';
import { GetCategoriesHandler } from './queries/get-categories/get-categories.handler';
import { GetCategoryByIdHandler } from './queries/get-category-by-id/get-category-by-id.handler';

const CommandHandlers = [
  CreateCategoryHandler,
  UpdateCategoryHandler,
  DeleteCategoryHandler,
];

const QueryHandlers = [
  GetCategoriesHandler,
  GetCategoryByIdHandler,
];

@Module({
  imports: [CqrsModule, PrismaModule],
  controllers: [CategoriesController],
  providers: [
    CategoriesService,
    ...CommandHandlers,
    ...QueryHandlers,
  ],
})
export class CategoriesModule {}
