import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetPaymentQuery } from './get-payment.query';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { Role } from '@prisma/client';

@QueryHandler(GetPaymentQuery)
export class GetPaymentHandler implements IQueryHandler<GetPaymentQuery> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: GetPaymentQuery) {
    const { orderId, userId, userRole } = query;

    const payment = await this.prisma.payment.findUnique({
      where: { orderId },
      include: {
        order: {
          include: {
            orderItems: {
              include: { ticketType: { include: { event: true } } },
            },
          },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException('Pembayaran tidak ditemukan');
    }

    if (userRole === Role.CUSTOMER) {
      if (payment.order.userId !== userId) {
        throw new ForbiddenException('Akses ditolak');
      }
    } else if (userRole === Role.ORGANIZER) {
      const eventOrganizerId =
        payment.order.orderItems[0]?.ticketType?.event?.organizerId;
      if (eventOrganizerId !== userId) {
        throw new ForbiddenException(
          'Akses ditolak. Pesanan ini bukan untuk event Anda.',
        );
      }
    }

    // Don't return the whole order structure just the payment info, optionally include orderId
    const { order, ...paymentInfo } = payment;
    return paymentInfo;
  }
}
