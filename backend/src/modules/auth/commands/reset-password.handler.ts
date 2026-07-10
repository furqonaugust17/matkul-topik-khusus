import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ResetPasswordCommand } from './reset-password.command';
import { PrismaService } from '../../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

@CommandHandler(ResetPasswordCommand)
export class ResetPasswordCommandHandler implements ICommandHandler<ResetPasswordCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  async execute(command: ResetPasswordCommand): Promise<void> {
    const { token, newPassword } = command.dto;

    // 1. Cari user berdasarkan resetPasswordToken
    const user = await this.prisma.user.findFirst({
      where: { resetPasswordToken: token },
    });

    if (!user) {
      throw new BadRequestException('Token tidak valid atau sudah kadaluwarsa');
    }

    // 2. Cek apakah token belum expired
    if (user.resetPasswordExpiry && user.resetPasswordExpiry < new Date()) {
      throw new BadRequestException('Token tidak valid atau sudah kadaluwarsa');
    }

    // 4. Hash password baru
    const passwordHash = await bcrypt.hash(newPassword, 10);

    // 5 & 6. Update password hash dan nullify token
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetPasswordToken: null,
        resetPasswordExpiry: null,
      },
    });

    // 7. Invalidate semua refresh token user (force logout semua device)
    await this.redisService.invalidateAllRefreshTokens(user.id);
  }
}
