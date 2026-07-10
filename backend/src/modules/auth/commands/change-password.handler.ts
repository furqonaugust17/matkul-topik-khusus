import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ChangePasswordCommand } from './change-password.command';
import { PrismaService } from '../../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

@CommandHandler(ChangePasswordCommand)
export class ChangePasswordCommandHandler implements ICommandHandler<ChangePasswordCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  async execute(command: ChangePasswordCommand): Promise<void> {
    const { dto, userId } = command;
    const { currentPassword, newPassword } = dto;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException('User tidak ditemukan');
    }

    // 1. Verifikasi current password
    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.passwordHash,
    );
    if (!isPasswordValid) {
      throw new BadRequestException('Password saat ini tidak valid');
    }

    // 2. Hash new password
    const passwordHash = await bcrypt.hash(newPassword, 10);

    // 3. Update di database
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    // 4. Opsional: invalidate semua refresh token kecuali yang sedang dipakai
    // Karena kita tidak mem-passing current JTI ke sini, kita invalidate semua saja
    // (force re-login di semua perangkat termasuk yang ini untuk keamanan).
    await this.redisService.invalidateAllRefreshTokens(userId);
  }
}
