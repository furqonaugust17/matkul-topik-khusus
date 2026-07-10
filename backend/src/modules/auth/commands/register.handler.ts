import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { RegisterCommand } from './register.command';
import { PrismaService } from '../../../prisma/prisma.service';
import { RabbitMQProducerService } from '../../rabbitmq/rabbitmq-producer.service';
import { ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { Role } from '@prisma/client';

@CommandHandler(RegisterCommand)
export class RegisterCommandHandler implements ICommandHandler<RegisterCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly rabbitmqProducer: RabbitMQProducerService,
  ) {}

  async execute(command: RegisterCommand): Promise<void> {
    const { email, password, name } = command.dto;

    // 1. Cek apakah email sudah terdaftar
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Email sudah terdaftar');
    }

    // 2. Hash password (salt rounds minimal 10)
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // 3. Generate emailVerificationToken
    const emailVerificationToken = uuidv4();

    // 4. Simpan user ke database
    const newUser = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        role: Role.CUSTOMER,
        isEmailVerified: false,
        emailVerificationToken,
      },
    });

    // 5. Kirim email verifikasi via RabbitMQ
    await this.rabbitmqProducer.publishSendEmail({
      type: 'EMAIL_VERIFICATION',
      to: newUser.email,
      userId: newUser.id,
      data: {
        name: newUser.name,
        verificationUrl: `${process.env.FRONTEND_URL}/verify-email?token=${emailVerificationToken}`,
      },
    });
  }
}
