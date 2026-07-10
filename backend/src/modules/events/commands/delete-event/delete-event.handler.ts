import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DeleteEventCommand } from './delete-event.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { checkEventOwnership } from '../../utils/ownership.util';
import { OrderStatus } from '@prisma/client';

@CommandHandler(DeleteEventCommand)
export class DeleteEventHandler implements ICommandHandler<DeleteEventCommand> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(command: DeleteEventCommand) {
    const { id, userId, userRole } = command;

    const event = await this.prisma.event.findUnique({
      where: { id, isDeleted: false },
    });

    if (!event) {
      throw new NotFoundException('Event tidak ditemukan');
    }

    checkEventOwnership(event.organizerId, userId, userRole);

    const activeOrdersCount = await this.prisma.order.count({
      where: {
        status: { in: [OrderStatus.PENDING, OrderStatus.PAID] },
        orderItems: { some: { ticketType: { eventId: id } } },
      },
    });

    if (activeOrdersCount > 0) {
      throw new BadRequestException('Event dengan pesanan aktif (PENDING/PAID) tidak dapat dihapus');
    }

    return this.prisma.event.update({
      where: { id },
      data: { isDeleted: true },
    });
  }
}
