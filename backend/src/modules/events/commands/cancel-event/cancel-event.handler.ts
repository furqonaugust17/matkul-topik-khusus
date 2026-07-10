import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CancelEventCommand } from './cancel-event.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { checkEventOwnership } from '../../utils/ownership.util';
import { EventStatus, OrderStatus } from '@prisma/client';
import { RedisService } from '../../../redis/redis.service';

@CommandHandler(CancelEventCommand)
export class CancelEventHandler implements ICommandHandler<CancelEventCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  async execute(command: CancelEventCommand) {
    const { id, userId, userRole } = command;

    const event = await this.prisma.event.findUnique({
      where: { id, isDeleted: false },
    });

    if (!event) {
      throw new NotFoundException('Event tidak ditemukan');
    }

    checkEventOwnership(event.organizerId, userId, userRole);

    const paidOrdersCount = await this.prisma.order.count({
      where: {
        status: OrderStatus.PAID,
        orderItems: { some: { ticketType: { eventId: id } } },
      },
    });

    if (paidOrdersCount > 0) {
      throw new BadRequestException(
        'Event dengan pesanan yang telah dibayar tidak dapat dibatalkan',
      );
    }

    const cancelledEvent = await this.prisma.event.update({
      where: { id },
      data: { status: EventStatus.CANCELLED },
    });

    await this.redisService.del(`event:detail:${id}`);
    await this.redisService.delByPattern('event:list:*');

    return cancelledEvent;
  }
}
