import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { SimulatePaymentCommand } from './simulate-payment.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import {
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import { PaymentSimulationStatus } from '../../dto/simulate-payment.dto';
import { RabbitMQProducerService } from '../../../rabbitmq/rabbitmq-producer.service';

@CommandHandler(SimulatePaymentCommand)
export class SimulatePaymentHandler implements ICommandHandler<SimulatePaymentCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly rabbitmqProducer: RabbitMQProducerService,
  ) {}

  async execute(command: SimulatePaymentCommand) {
    const { orderId, userId, dto } = command;

    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        payment: true,
        orderItems: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Pesanan tidak ditemukan');
    }

    if (order.userId !== userId) {
      throw new ForbiddenException(
        'Akses ditolak. Anda bukan pemilik pesanan ini.',
      );
    }

    const payment = order.payment;
    if (!payment) {
      throw new NotFoundException(
        'Data pembayaran tidak ditemukan untuk pesanan ini',
      );
    }

    // Idempotency check
    if (payment.status !== PaymentStatus.PENDING) {
      // Cached result
      return {
        message: 'Pembayaran sudah diproses sebelumnya',
        payment,
      };
    }

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException(
        `Tidak dapat memproses pembayaran untuk pesanan dengan status ${order.status}`,
      );
    }

    if (order.expiresAt < new Date()) {
      throw new BadRequestException('Batas waktu pembayaran telah habis');
    }

    const updatedPayment = await this.prisma.$transaction(async (tx) => {
      let finalPayment;

      if (dto.status === PaymentSimulationStatus.SUCCESS) {
        // Handle SUCCESS
        finalPayment = await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: PaymentStatus.SUCCESS,
            method: dto.method || 'SIMULATOR',
            paidAt: new Date(),
          },
        });

        await tx.order.update({
          where: { id: orderId },
          data: { status: OrderStatus.PAID },
        });
      } else {
        // Handle FAILED
        finalPayment = await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: PaymentStatus.FAILED,
            method: dto.method || 'SIMULATOR',
          },
        });

        await tx.order.update({
          where: { id: orderId },
          data: { status: OrderStatus.CANCELLED },
        });

        // Return stock
        for (const item of order.orderItems) {
          await tx.ticketType.update({
            where: { id: item.ticketTypeId },
            data: {
              stockAvailable: { increment: item.qty },
              version: { increment: 1 },
            },
          });
        }
      }

      return finalPayment;
    });

    // Publish event
    if (dto.status === PaymentSimulationStatus.SUCCESS) {
      try {
        await this.rabbitmqProducer.publishGenerateTicket({
          orderId: orderId,
          userId: userId,
        });
      } catch (error) {
        // Fallback if RabbitMQ is down: log the error. The system might need a reconciliation job later.
        console.error(`Gagal mengirim event tiket untuk order ${orderId}:`, error);
      }
    } else {
      // OrderCancelledEvent handling could be placed here if needed, but for now we skip or log it
    }

    return {
      message: `Simulasi pembayaran berhasil diproses dengan status ${dto.status}`,
      payment: updatedPayment,
    };
  }
}
