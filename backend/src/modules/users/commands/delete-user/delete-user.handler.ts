import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DeleteUserCommand } from './delete-user.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

@CommandHandler(DeleteUserCommand)
export class DeleteUserHandler implements ICommandHandler<DeleteUserCommand> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(command: DeleteUserCommand) {
    const { targetUserId, currentUserId } = command;

    if (targetUserId === currentUserId) {
      throw new BadRequestException('Tidak dapat menghapus diri sendiri');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: targetUserId, isDeleted: false },
    });

    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    await this.prisma.user.update({
      where: { id: targetUserId },
      data: { isDeleted: true },
    });

    return { message: 'User berhasil dihapus' };
  }
}
