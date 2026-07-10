import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DeleteCategoryCommand } from './delete-category.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import { ConflictException, NotFoundException } from '@nestjs/common';

@CommandHandler(DeleteCategoryCommand)
export class DeleteCategoryHandler implements ICommandHandler<DeleteCategoryCommand> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(command: DeleteCategoryCommand) {
    const { id } = command;

    const existingCategory = await this.prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: { events: true },
        },
      },
    });

    if (!existingCategory) {
      throw new NotFoundException('Kategori tidak ditemukan');
    }

    if (existingCategory._count.events > 0) {
      throw new ConflictException(
        'Kategori tidak dapat dihapus karena masih digunakan oleh event',
      );
    }

    await this.prisma.category.delete({
      where: { id },
    });

    return { message: 'Kategori berhasil dihapus' };
  }
}
