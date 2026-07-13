import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetMyEventsQuery } from './get-my-events.query';
import { PrismaService } from '../../../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@QueryHandler(GetMyEventsQuery)
export class GetMyEventsHandler implements IQueryHandler<GetMyEventsQuery> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: GetMyEventsQuery) {
    const { dto, userId } = query;
    const { page = 1, limit = 10, status, search } = dto;
    const skip = (page - 1) * limit;
    const take = limit;

    const where: Prisma.EventWhereInput = {
      organizerId: userId,
      isDeleted: false,
    };

    if (search) {
      where.title = { contains: search, mode: 'insensitive' };
    }

    if (status) {
      where.status = status;
    }

    const [events, total] = await Promise.all([
      this.prisma.event.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          category: true,
          venue: true,
          ticketTypes: {
            select: { stockTotal: true, stockAvailable: true }
          },
        },
      }),
      this.prisma.event.count({ where }),
    ]);

    return {
      data: events,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
