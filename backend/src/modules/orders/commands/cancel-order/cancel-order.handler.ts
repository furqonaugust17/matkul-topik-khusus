import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CancelOrderCommand } from './cancel-order.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import {
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { OrderStatus, PaymentStatus, Role } from '@prisma/client';

@CommandHandler(CancelOrderCommand)
export class CancelOrderHandler implements ICommandHandler<CancelOrderCommand> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(command: CancelOrderCommand) {
    const { orderId, userId, userRole } = command;

    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        orderItems: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order tidak ditemukan');
    }

    if (userRole === Role.CUSTOMER && order.userId !== userId) {
      throw new ForbiddenException(
        'Anda tidak memiliki akses untuk membatalkan pesanan ini',
      );
    }

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException(
        'Hanya pesanan dengan status PENDING yang dapat dibatalkan',
      );
    }

    // Process cancellation within a transaction
    const updatedOrder = await this.prisma.$transaction(async (tx) => {
      // 1. Update order status
      const cancelledOrder = await tx.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.CANCELLED },
        include: {
          orderItems: { include: { ticketType: true } },
          payment: true,
        },
      });

      // 2. Increment stock for each item
      for (const item of order.orderItems) {
        await tx.ticketType.update({
          where: { id: item.ticketTypeId },
          data: {
            stockAvailable: { increment: item.qty },
            version: { increment: 1 },
          },
        });
      }

      // 3. Update payment status to FAILED/CANCELLED
      const payment = await tx.payment.findUnique({ where: { orderId } });
      if (payment) {
        await tx.payment.update({
          where: { orderId },
          data: { status: PaymentStatus.FAILED },
        });
        if (cancelledOrder.payment) {
          cancelledOrder.payment.status = PaymentStatus.FAILED;
        }
      }

      return cancelledOrder;
    });

    return updatedOrder;
  }
}
