import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateEventCommand } from './update-event.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { checkEventOwnership } from '../../utils/ownership.util';
import { EventStatus, OrderStatus } from '@prisma/client';
import { RedisService } from '../../../redis/redis.service';

@CommandHandler(UpdateEventCommand)
export class UpdateEventHandler implements ICommandHandler<UpdateEventCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  async execute(command: UpdateEventCommand) {
    const { id, dto, userId, userRole } = command;

    const event = await this.prisma.event.findUnique({
      where: { id, isDeleted: false },
    });

    if (!event) {
      throw new NotFoundException('Event tidak ditemukan');
    }

    checkEventOwnership(event.organizerId, userId, userRole);

    if (event.status === EventStatus.PUBLISHED) {
      const paidOrdersCount = await this.prisma.order.count({
        where: {
          status: OrderStatus.PAID,
          orderItems: { some: { ticketType: { eventId: id } } },
        },
      });

      if (paidOrdersCount > 0) {
        if (dto.startDate || dto.endDate) {
          throw new BadRequestException(
            'Tidak dapat mengubah tanggal event yang sudah dipublikasi dan memiliki pesanan yang telah dibayar',
          );
        }
      }
    }

    const updatedEvent = await this.prisma.event.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        categoryId: dto.categoryId,
        venueId: dto.venueId,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
        imageUrl: dto.imageUrl,
      },
    });

    await this.redisService.del(`event:detail:${id}`);
    await this.redisService.delByPattern('event:list:*');

    return updatedEvent;
  }
}
