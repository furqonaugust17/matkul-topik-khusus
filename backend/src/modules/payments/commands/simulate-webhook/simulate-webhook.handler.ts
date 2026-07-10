import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { SimulateWebhookCommand } from './simulate-webhook.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import { PaymentCompletedEvent } from '../../events/payment-completed.event';
import { OrderCancelledEvent } from '../../events/order-cancelled.event';
import { PaymentSimulationStatus } from '../../dto/simulate-payment.dto';

@CommandHandler(SimulateWebhookCommand)
export class SimulateWebhookHandler implements ICommandHandler<SimulateWebhookCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: SimulateWebhookCommand) {
    const { orderId, idempotencyKey, status } = command.dto;

    const payment = await this.prisma.payment.findUnique({
      where: { orderId },
      include: {
        order: {
          include: { orderItems: true },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException('Data pembayaran tidak ditemukan');
    }

    if (payment.idempotencyKey !== idempotencyKey) {
      throw new BadRequestException('Idempotency key tidak valid');
    }

    const order = payment.order;

    // Idempotency check
    if (payment.status !== PaymentStatus.PENDING) {
      // Webhook usually returns 200 OK without errors if already processed
      return {
        message: 'Pembayaran sudah diproses sebelumnya',
        payment,
      };
    }

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException(
        `Tidak dapat memproses webhook untuk pesanan dengan status ${order.status}`,
      );
    }

    const updatedPayment = await this.prisma.$transaction(async (tx) => {
      let finalPayment;

      if (status === PaymentSimulationStatus.SUCCESS) {
        finalPayment = await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: PaymentStatus.SUCCESS,
            method: 'WEBHOOK_SIMULATOR',
            paidAt: new Date(),
          },
        });

        await tx.order.update({
          where: { id: orderId },
          data: { status: OrderStatus.PAID },
        });
      } else {
        finalPayment = await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: PaymentStatus.FAILED,
            method: 'WEBHOOK_SIMULATOR',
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

    if (status === PaymentSimulationStatus.SUCCESS) {
      this.eventBus.publish(
        new PaymentCompletedEvent(orderId, payment.id, order.userId),
      );
    } else {
      this.eventBus.publish(
        new OrderCancelledEvent(orderId, 'Payment Webhook Failed Simulation'),
      );
    }

    return {
      message: `Webhook berhasil diproses dengan status ${status}`,
      payment: updatedPayment,
    };
  }
}
