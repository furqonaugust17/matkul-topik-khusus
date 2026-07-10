import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateCategoryCommand } from './create-category.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import { ConflictException } from '@nestjs/common';

@CommandHandler(CreateCategoryCommand)
export class CreateCategoryHandler implements ICommandHandler<CreateCategoryCommand> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(command: CreateCategoryCommand) {
    const { dto } = command;

    const existingCategory = await this.prisma.category.findUnique({
      where: { name: dto.name },
    });

    if (existingCategory) {
      throw new ConflictException('Kategori dengan nama ini sudah ada');
    }

    return this.prisma.category.create({
      data: {
        name: dto.name,
        description: dto.description,
      },
    });
  }
}
