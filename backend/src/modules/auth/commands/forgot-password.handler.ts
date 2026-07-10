import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ForgotPasswordCommand } from './forgot-password.command';
import { PrismaService } from '../../../prisma/prisma.service';
import { RabbitMQProducerService } from '../../rabbitmq/rabbitmq-producer.service';
import { v4 as uuidv4 } from 'uuid';

@CommandHandler(ForgotPasswordCommand)
export class ForgotPasswordCommandHandler implements ICommandHandler<ForgotPasswordCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly rabbitmqProducer: RabbitMQProducerService,
  ) {}

  async execute(command: ForgotPasswordCommand): Promise<void> {
    const { email } = command.dto;

    // 1. Cari user berdasarkan email
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    // 2. Jika tidak ditemukan -> tetap return sukses
    if (!user) {
      return; 
    }

    // 3. Generate resetPasswordToken (random string)
    const resetPasswordToken = uuidv4();

    // 4. Set resetPasswordExpiry (1 jam dari sekarang)
    const resetPasswordExpiry = new Date();
    resetPasswordExpiry.setHours(resetPasswordExpiry.getHours() + 1);

    // 5. Simpan token dan expiry ke database
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken,
        resetPasswordExpiry,
      },
    });

    // 6. Kirim email reset password via RabbitMQ
    await this.rabbitmqProducer.publishSendEmail({
      type: 'RESET_PASSWORD',
      to: user.email,
      userId: user.id,
      data: {
        name: user.name,
        resetUrl: `${process.env.FRONTEND_URL}/reset-password?token=${resetPasswordToken}`,
      },
    });
  }
}
