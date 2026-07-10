import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateTicketTypeCommand } from './update-ticket-type.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { checkEventOwnership } from '../../../events/utils/ownership.util';
import { EventStatus } from '@prisma/client';

@CommandHandler(UpdateTicketTypeCommand)
export class UpdateTicketTypeHandler implements ICommandHandler<UpdateTicketTypeCommand> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(command: UpdateTicketTypeCommand) {
    const { eventId, ticketTypeId, dto, userId, userRole } = command;

    const event = await this.prisma.event.findUnique({
      where: { id: eventId, isDeleted: false },
    });

    if (!event) {
      throw new NotFoundException('Event tidak ditemukan');
    }

    checkEventOwnership(event.organizerId, userId, userRole);

    const ticketType = await this.prisma.ticketType.findFirst({
      where: { id: ticketTypeId, eventId },
    });

    if (!ticketType) {
      throw new NotFoundException('Tipe tiket tidak ditemukan pada event ini');
    }

    const updates: any = {
      name: dto.name,
      description: dto.description,
      price: dto.price,
    };

    if (
      dto.stockTotal !== undefined &&
      dto.stockTotal !== ticketType.stockTotal
    ) {
      const soldQuantity = ticketType.stockTotal - ticketType.stockAvailable;

      if (event.status === EventStatus.PUBLISHED) {
        if (dto.stockTotal < soldQuantity) {
          throw new BadRequestException(
            `Tidak dapat mengurangi total stok di bawah jumlah yang sudah terjual (${soldQuantity})`,
          );
        }
      }

      const diff = dto.stockTotal - ticketType.stockTotal;
      updates.stockTotal = dto.stockTotal;
      updates.stockAvailable = ticketType.stockAvailable + diff;

      if (updates.stockAvailable < 0) {
        throw new BadRequestException(
          'Total stok tidak valid karena menyebabkan stok tersedia menjadi negatif',
        );
      }
    }

    return this.prisma.ticketType.update({
      where: { id: ticketTypeId },
      data: updates,
    });
  }
}
