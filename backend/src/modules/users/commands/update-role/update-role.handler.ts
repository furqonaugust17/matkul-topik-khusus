import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateRoleCommand } from './update-role.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

@CommandHandler(UpdateRoleCommand)
export class UpdateRoleHandler implements ICommandHandler<UpdateRoleCommand> {
  constructor(private readonly prisma: PrismaService) {}

  private excludePassword(user: any) {
    if (user) {
      delete user.passwordHash;
      delete user.emailVerificationToken;
      delete user.resetPasswordToken;
      delete user.resetPasswordExpiry;
    }
    return user;
  }

  async execute(command: UpdateRoleCommand) {
    const { targetUserId, currentUserId, dto } = command;

    if (targetUserId === currentUserId) {
      throw new BadRequestException('Tidak dapat mengubah role diri sendiri');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: targetUserId, isDeleted: false },
    });

    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: targetUserId },
      data: { role: dto.role },
    });

    return this.excludePassword(updatedUser);
  }
}
