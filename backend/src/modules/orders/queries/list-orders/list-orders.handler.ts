import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ListOrdersQuery } from './list-orders.query';
import { PrismaService } from '../../../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@QueryHandler(ListOrdersQuery)
export class ListOrdersHandler implements IQueryHandler<ListOrdersQuery> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: ListOrdersQuery) {
    const {
      page = 1,
      limit = 10,
      status,
      userId,
      eventId,
      dateFrom,
      dateTo,
    } = query.dto;
    const skip = (page - 1) * limit;

    const where: Prisma.OrderWhereInput = {};

    if (status) {
      where.status = status;
    }

    if (userId) {
      where.userId = userId;
    }

    if (eventId) {
      where.orderItems = {
        some: {
          ticketType: {
            eventId,
          },
        },
      };
    }

    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = new Date(dateFrom);
      if (dateTo) where.createdAt.lte = new Date(dateTo);
    }

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, name: true, email: true },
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
          }
        }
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
