import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { AdminEventsQuery } from './admin-events.query';
import { PrismaService } from '../../../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@QueryHandler(AdminEventsQuery)
export class AdminEventsHandler implements IQueryHandler<AdminEventsQuery> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: AdminEventsQuery) {
    const {
      page = 1,
      limit = 10,
      search,
      categoryId,
      startDateFrom,
      startDateTo,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query.dto;

    const skip = (page - 1) * limit;
    const take = limit;

    const where: Prisma.EventWhereInput = {
      isDeleted: false,
    };

    if (search) {
      where.title = { contains: search, mode: 'insensitive' };
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (startDateFrom || startDateTo) {
      where.startDate = {};
      if (startDateFrom) where.startDate.gte = new Date(startDateFrom);
      if (startDateTo) where.startDate.lte = new Date(startDateTo);
    }

    const orderBy: Prisma.EventOrderByWithRelationInput = {
      [sortBy]: sortOrder,
    };

    const [events, total] = await Promise.all([
      this.prisma.event.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          category: true,
          venue: true,
          organizer: {
            select: { id: true, name: true },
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
