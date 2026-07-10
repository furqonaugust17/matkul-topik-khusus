import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateCategoryCommand } from './update-category.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import { ConflictException, NotFoundException } from '@nestjs/common';

@CommandHandler(UpdateCategoryCommand)
export class UpdateCategoryHandler implements ICommandHandler<UpdateCategoryCommand> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(command: UpdateCategoryCommand) {
    const { id, dto } = command;

    const existingCategory = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!existingCategory) {
      throw new NotFoundException('Kategori tidak ditemukan');
    }

    if (dto.name && dto.name !== existingCategory.name) {
      const nameConflict = await this.prisma.category.findUnique({
        where: { name: dto.name },
      });

      if (nameConflict) {
        throw new ConflictException('Kategori dengan nama ini sudah ada');
      }
    }

    return this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
      },
    });
  }
}
