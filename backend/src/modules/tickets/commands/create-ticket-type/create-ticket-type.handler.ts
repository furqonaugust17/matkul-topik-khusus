import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateTicketTypeCommand } from './create-ticket-type.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { checkEventOwnership } from '../../../events/utils/ownership.util';
import { EventStatus } from '@prisma/client';

@CommandHandler(CreateTicketTypeCommand)
export class CreateTicketTypeHandler implements ICommandHandler<CreateTicketTypeCommand> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(command: CreateTicketTypeCommand) {
    const { eventId, dto, userId, userRole } = command;

    const event = await this.prisma.event.findUnique({
      where: { id: eventId, isDeleted: false },
    });

    if (!event) {
      throw new NotFoundException('Event tidak ditemukan');
    }

    checkEventOwnership(event.organizerId, userId, userRole);

    if (event.status !== EventStatus.DRAFT) {
      throw new BadRequestException(
        'Hanya dapat menambahkan tipe tiket ke event dengan status DRAFT',
      );
    }

    return this.prisma.ticketType.create({
      data: {
        eventId,
        name: dto.name,
        description: dto.description,
        price: dto.price,
        stockTotal: dto.stockTotal,
        stockAvailable: dto.stockTotal,
        version: 0,
      },
    });
  }
}
