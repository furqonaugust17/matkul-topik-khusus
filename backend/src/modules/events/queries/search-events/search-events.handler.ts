import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { SearchEventsQuery } from './search-events.query';
import { PrismaService } from '../../../../prisma/prisma.service';
import { Prisma, EventStatus } from '@prisma/client';
import { RedisService } from '../../../redis/redis.service';
import * as crypto from 'crypto';

@QueryHandler(SearchEventsQuery)
export class SearchEventsHandler implements IQueryHandler<SearchEventsQuery> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  async execute(query: SearchEventsQuery) {
    const hash = crypto
      .createHash('md5')
      .update(JSON.stringify(query.dto))
      .digest('hex');
    const cacheKey = `event:list:${hash}`;

    const cachedData = await this.redisService.get(cacheKey);
    if (cachedData) {
      return cachedData;
    }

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
      status: EventStatus.PUBLISHED,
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

    const result = {
      data: events,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };

    // Cache with 30s TTL
    await this.redisService.set(cacheKey, result, 30 * 1000);

    return result;
  }
}
