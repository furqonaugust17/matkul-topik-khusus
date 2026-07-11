import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetOrderQuery } from './get-order.query';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { Role } from '@prisma/client';

@QueryHandler(GetOrderQuery)
export class GetOrderHandler implements IQueryHandler<GetOrderQuery> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: GetOrderQuery) {
    const { orderId, userId, userRole } = query;

    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        orderItems: {
          include: {
            ticketType: {
              include: { event: true },
            },
            tickets: true,
          },
        },
        payment: {
          select: {
            id: true,
            status: true,
            method: true,
            paidAt: true,
            orderId: true,
            createdAt: true,
            updatedAt: true
          }
        },
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order tidak ditemukan');
    }

    if (userRole === Role.CUSTOMER) {
      if (order.userId !== userId) {
        throw new ForbiddenException('Akses ditolak');
      }
    } else if (userRole === Role.ORGANIZER) {
      const eventOrganizerId =
        order.orderItems[0]?.ticketType?.event?.organizerId;
      if (eventOrganizerId !== userId) {
        throw new ForbiddenException(
          'Akses ditolak. Pesanan ini bukan untuk event Anda.',
        );
      }
    }

    const remainingSeconds =
      order.status === 'PENDING'
        ? Math.max(
            0,
            Math.floor((order.expiresAt.getTime() - Date.now()) / 1000),
          )
        : 0;

    return {
      ...order,
      remainingSeconds,
    };
  }
}
