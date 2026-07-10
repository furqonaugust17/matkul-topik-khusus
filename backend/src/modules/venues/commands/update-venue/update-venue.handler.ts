import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateVenueCommand } from './update-venue.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

@CommandHandler(UpdateVenueCommand)
export class UpdateVenueHandler implements ICommandHandler<UpdateVenueCommand> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(command: UpdateVenueCommand) {
    const { id, dto } = command;

    const existingVenue = await this.prisma.venue.findUnique({
      where: { id },
    });

    if (!existingVenue) {
      throw new NotFoundException('Venue tidak ditemukan');
    }

    return this.prisma.venue.update({
      where: { id },
      data: {
        name: dto.name,
        address: dto.address,
        capacity: dto.capacity,
      },
    });
  }
}
