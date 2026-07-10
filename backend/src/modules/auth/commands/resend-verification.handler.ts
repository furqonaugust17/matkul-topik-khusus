import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ResendVerificationCommand } from './resend-verification.command';
import { PrismaService } from '../../../prisma/prisma.service';
import { EmailService } from '../../email/email.service';
import { BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

@CommandHandler(ResendVerificationCommand)
export class ResendVerificationCommandHandler implements ICommandHandler<ResendVerificationCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
  ) {}

  async execute(command: ResendVerificationCommand): Promise<void> {
    const { email } = command.dto;

    // 1. Cari user berdasarkan email
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Return success / bad request ? Task requirement says:
      // "Jika sudah verified -> throw BadRequestException"
      // If user not found, we shouldn't throw error to avoid email enumeration, but we can return early.
      return; 
    }

    if (user.isEmailVerified) {
      throw new BadRequestException('Email sudah diverifikasi');
    }

    // 3. Generate token baru
    const emailVerificationToken = uuidv4();

    // 4. Update emailVerificationToken di database
    await this.prisma.user.update({
      where: { id: user.id },
      data: { emailVerificationToken },
    });

    // 5. Kirim email ulang
    await this.emailService.sendVerificationEmail(user.email, emailVerificationToken);
  }
}
