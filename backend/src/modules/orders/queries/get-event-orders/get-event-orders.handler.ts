import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetEventOrdersQuery } from './get-event-orders.query';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { Prisma, Role } from '@prisma/client';

@QueryHandler(GetEventOrdersQuery)
export class GetEventOrdersHandler implements IQueryHandler<GetEventOrdersQuery> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: GetEventOrdersQuery) {
    const { eventId, dto, userId, userRole } = query;
    const { page = 1, limit = 10, status } = dto;
    const skip = (page - 1) * limit;

    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Event tidak ditemukan');
    }

    if (userRole === Role.ORGANIZER && event.organizerId !== userId) {
      throw new ForbiddenException(
        'Akses ditolak. Anda bukan pembuat event ini.',
      );
    }

    const where: Prisma.OrderWhereInput = {
      orderItems: {
        some: {
          ticketType: {
            eventId,
          },
        },
      },
    };

    if (status) {
      where.status = status;
    }

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { name: true, email: true },
          },
          orderItems: {
            include: { ticketType: true },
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
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    const mappedOrders = orders.map((order) => ({
      ...order,
      remainingSeconds:
        order.status === 'PENDING'
          ? Math.max(
              0,
              Math.floor((order.expiresAt.getTime() - Date.now()) / 1000),
            )
          : 0,
    }));

    return {
      data: mappedOrders,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
