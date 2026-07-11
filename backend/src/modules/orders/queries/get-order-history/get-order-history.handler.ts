import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetOrderHistoryQuery } from './get-order-history.query';
import { PrismaService } from '../../../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@QueryHandler(GetOrderHistoryQuery)
export class GetOrderHistoryHandler implements IQueryHandler<GetOrderHistoryQuery> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: GetOrderHistoryQuery) {
    const { userId, dto } = query;
    const { page = 1, limit = 10, status } = dto;
    const skip = (page - 1) * limit;

    const where: Prisma.OrderWhereInput = {
      userId,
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
          orderItems: {
            include: {
              ticketType: {
                include: { event: true },
              },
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
