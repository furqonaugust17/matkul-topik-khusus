import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetEventQuery } from './get-event.query';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';
import { RedisService } from '../../../redis/redis.service';


@QueryHandler(GetEventQuery)
export class GetEventHandler implements IQueryHandler<GetEventQuery> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  async execute(query: GetEventQuery) {
    const { id } = query;
    const cacheKey = `event:detail:${id}`;

    const cachedEvent = await this.redisService.get(cacheKey);
    if (cachedEvent) {
      return cachedEvent;
    }

    const event = await this.prisma.event.findUnique({
      where: { id, isDeleted: false },
      include: {
        category: true,
        venue: true,
        organizer: {
          select: { id: true, name: true, email: true },
        },
        ticketTypes: true,
      },
    });

    if (!event) {
      throw new NotFoundException('Event tidak ditemukan');
    }

    await this.redisService.set(cacheKey, event, 5 * 60 * 1000);

    return event;
  }
}

