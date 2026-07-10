import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateEventCommand } from './create-event.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';
import { EventStatus } from '@prisma/client';

@CommandHandler(CreateEventCommand)
export class CreateEventHandler implements ICommandHandler<CreateEventCommand> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(command: CreateEventCommand) {
    const { dto, userId } = command;

    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });
    if (!category) {
      throw new NotFoundException('Kategori tidak ditemukan');
    }

    const venue = await this.prisma.venue.findUnique({
      where: { id: dto.venueId },
    });
    if (!venue) {
      throw new NotFoundException('Venue tidak ditemukan');
    }

    return this.prisma.event.create({
      data: {
        title: dto.title,
        description: dto.description,
        categoryId: dto.categoryId,
        venueId: dto.venueId,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        imageUrl: dto.imageUrl,
        organizerId: userId,
        status: EventStatus.DRAFT,
        isDeleted: false,
      },
      include: {
        category: true,
        venue: true,
      },
    });
  }
}
