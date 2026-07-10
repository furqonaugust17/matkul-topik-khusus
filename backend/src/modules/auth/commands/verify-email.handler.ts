import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { VerifyEmailCommand } from './verify-email.command';
import { PrismaService } from '../../../prisma/prisma.service';
import { BadRequestException } from '@nestjs/common';

@CommandHandler(VerifyEmailCommand)
export class VerifyEmailCommandHandler implements ICommandHandler<VerifyEmailCommand> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(command: VerifyEmailCommand): Promise<void> {
    const { token } = command.dto;

    // 1. Cari user berdasarkan token
    const user = await this.prisma.user.findFirst({
      where: { emailVerificationToken: token },
    });

    if (!user) {
      // 2. Jika tidak ditemukan -> BadRequestException
      throw new BadRequestException('Token tidak valid');
    }

    // 3. Update user: isEmailVerified = true, emailVerificationToken = null
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isEmailVerified: true,
        emailVerificationToken: null,
      },
    });
  }
}
