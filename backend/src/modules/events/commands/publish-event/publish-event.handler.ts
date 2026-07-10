import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PublishEventCommand } from './publish-event.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { checkEventOwnership } from '../../utils/ownership.util';
import { EventStatus } from '@prisma/client';
import { RedisService } from '../../../redis/redis.service';

@CommandHandler(PublishEventCommand)
export class PublishEventHandler implements ICommandHandler<PublishEventCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  async execute(command: PublishEventCommand) {
    const { id, userId, userRole } = command;

    const event = await this.prisma.event.findUnique({
      where: { id, isDeleted: false },
      include: {
        _count: {
          select: { ticketTypes: true },
        },
      },
    });

    if (!event) {
      throw new NotFoundException('Event tidak ditemukan');
    }

    checkEventOwnership(event.organizerId, userId, userRole);

    if (event.status !== EventStatus.DRAFT) {
      throw new BadRequestException(
        'Hanya event dengan status DRAFT yang bisa dipublikasi',
      );
    }

    if (event._count.ticketTypes === 0) {
      throw new BadRequestException(
        'Event harus memiliki minimal 1 tipe tiket untuk dipublikasi',
      );
    }

    if (new Date(event.startDate) <= new Date()) {
      throw new BadRequestException('Tanggal mulai event harus di masa depan');
    }

    const publishedEvent = await this.prisma.event.update({
      where: { id },
      data: { status: EventStatus.PUBLISHED },
    });

    await this.redisService.del(`event:detail:${id}`);
    await this.redisService.delByPattern('event:list:*');

    return publishedEvent;
  }
}
