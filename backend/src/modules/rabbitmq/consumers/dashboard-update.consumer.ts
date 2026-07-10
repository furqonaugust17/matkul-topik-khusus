import { Injectable, Logger, Inject } from '@nestjs/common';
import { RabbitSubscribe } from '@golevelup/nestjs-rabbitmq';
import { BaseConsumer } from '../base.consumer';
import type { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { BaseEventPayload } from '../rabbitmq-producer.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { EventStatus, OrderStatus } from '@prisma/client';
import { RedisService } from '../../redis/redis.service';

@Injectable()
export class DashboardUpdateConsumer extends BaseConsumer {
  protected readonly logger = new Logger(DashboardUpdateConsumer.name);

  constructor(
    @Inject(CACHE_MANAGER) cacheManager: Cache,
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {
    super(cacheManager);
  }

  @RabbitSubscribe({
    exchange: 'eventhub.exchange',
    routingKey: 'dashboard.update',
    queue: 'dashboard.update',
    queueOptions: {
      deadLetterExchange: 'eventhub.dlx',
      deadLetterRoutingKey: 'dashboard.update.dlq',
    },
  })
  public async subscribe(payload: BaseEventPayload) {
    return this.consume(payload);
  }

  async handle(payload: any): Promise<void> {
    this.logger.log('Updating dashboard statistics cache...');

    const totalEvents = await this.prisma.event.count({
      where: { status: EventStatus.PUBLISHED, isDeleted: false },
    });

    const totalTicketsSoldAgg = await this.prisma.orderItem.aggregate({
      _sum: { qty: true },
      where: { order: { status: OrderStatus.PAID } },
    });

    const totalRevenueAgg = await this.prisma.order.aggregate({
      _sum: { totalAmount: true },
      where: { status: OrderStatus.PAID },
    });

    const summary = {
      totalEvents,
      totalTicketsSold: totalTicketsSoldAgg._sum?.qty || 0,
      totalRevenue: totalRevenueAgg._sum?.totalAmount || 0,
    };

    // TTL 60 seconds
    await this.redisService.set('dashboard:summary', summary, 60 * 1000);

    this.logger.log('Dashboard cache updated successfully.');
  }
}
