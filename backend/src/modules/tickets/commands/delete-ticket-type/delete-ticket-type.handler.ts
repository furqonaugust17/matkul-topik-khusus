import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DeleteTicketTypeCommand } from './delete-ticket-type.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import {
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { checkEventOwnership } from '../../../events/utils/ownership.util';
import { EventStatus } from '@prisma/client';

@CommandHandler(DeleteTicketTypeCommand)
export class DeleteTicketTypeHandler implements ICommandHandler<DeleteTicketTypeCommand> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(command: DeleteTicketTypeCommand) {
    const { eventId, ticketTypeId, userId, userRole } = command;

    const event = await this.prisma.event.findUnique({
      where: { id: eventId, isDeleted: false },
    });

    if (!event) {
      throw new NotFoundException('Event tidak ditemukan');
    }

    checkEventOwnership(event.organizerId, userId, userRole);

    if (event.status !== EventStatus.DRAFT) {
      throw new BadRequestException(
        'Hanya dapat menghapus tipe tiket pada event dengan status DRAFT',
      );
    }

    const ticketType = await this.prisma.ticketType.findFirst({
      where: { id: ticketTypeId, eventId },
      include: {
        _count: {
          select: { orderItems: true },
        },
      },
    });

    if (!ticketType) {
      throw new NotFoundException('Tipe tiket tidak ditemukan pada event ini');
    }

    if (ticketType._count.orderItems > 0) {
      throw new ConflictException(
        'Tidak dapat menghapus tipe tiket yang sudah memiliki pesanan',
      );
    }

    await this.prisma.ticketType.delete({
      where: { id: ticketTypeId },
    });

    return { message: 'Tipe tiket berhasil dihapus' };
  }
}
