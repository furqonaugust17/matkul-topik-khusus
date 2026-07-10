import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';
import { OrderStatus, PaymentStatus } from '@prisma/client';

@Injectable()
export class OrderExpiryCron {
  private readonly logger = new Logger(OrderExpiryCron.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async handleExpiredOrders() {
    this.logger.debug('Running Order Expiry Job...');

    // Find all pending orders that have expired
    const expiredOrders = await this.prisma.order.findMany({
      where: {
        status: OrderStatus.PENDING,
        expiresAt: { lt: new Date() },
      },
      take: 100, // Batch process 100 orders at a time
      include: {
        orderItems: true,
        payment: true,
      },
    });

    if (expiredOrders.length === 0) {
      return;
    }

    this.logger.log(
      `Found ${expiredOrders.length} expired orders. Processing...`,
    );

    for (const order of expiredOrders) {
      try {
        await this.prisma.$transaction(async (tx) => {
          // Idempotency / Atomicity check: only update if still PENDING
          const updatedOrder = await tx.order.updateMany({
            where: {
              id: order.id,
              status: OrderStatus.PENDING,
            },
            data: {
              status: OrderStatus.EXPIRED,
            },
          });

          // If no rows were updated, it means another process already handled this order
          if (updatedOrder.count === 0) {
            this.logger.debug(
              `Order ${order.id} was already processed. Skipping.`,
            );
            return;
          }

          // Return stock
          for (const item of order.orderItems) {
            await tx.ticketType.update({
              where: { id: item.ticketTypeId },
              data: {
                stockAvailable: { increment: item.qty },
                version: { increment: 1 },
              },
            });
            this.logger.debug(
              `Expired order ${order.id}, returned ${item.qty} stock for ticket type ${item.ticketTypeId}`,
            );
          }

          // Update payment status if exists
          if (order.payment) {
            await tx.payment.update({
              where: { orderId: order.id },
              data: { status: PaymentStatus.FAILED },
            });
          }
        });

        this.logger.log(`Successfully expired order ${order.id}`);
      } catch (error) {
        this.logger.error(
          `Failed to expire order ${order.id}: ${error.message}`,
          error.stack,
        );
        // Continue to the next order without blocking the entire batch
      }
    }
  }
}
