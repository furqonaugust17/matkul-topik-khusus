import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CancelEventCommand } from './cancel-event.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { checkEventOwnership } from '../../utils/ownership.util';
import { EventStatus, OrderStatus } from '@prisma/client';

@CommandHandler(CancelEventCommand)
export class CancelEventHandler implements ICommandHandler<CancelEventCommand> {
  constructor(private readonly prisma: PrismaService) {}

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
      throw new BadRequestException('Event dengan pesanan yang telah dibayar tidak dapat dibatalkan');
    }

    return this.prisma.event.update({
      where: { id },
      data: { status: EventStatus.CANCELLED },
    });
  }
}
