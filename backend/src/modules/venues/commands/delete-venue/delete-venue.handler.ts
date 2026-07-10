import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DeleteVenueCommand } from './delete-venue.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import { ConflictException, NotFoundException } from '@nestjs/common';

@CommandHandler(DeleteVenueCommand)
export class DeleteVenueHandler implements ICommandHandler<DeleteVenueCommand> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(command: DeleteVenueCommand) {
    const { id } = command;

    const existingVenue = await this.prisma.venue.findUnique({
      where: { id },
      include: {
        _count: {
          select: { events: true },
        },
      },
    });

    if (!existingVenue) {
      throw new NotFoundException('Venue tidak ditemukan');
    }

    if (existingVenue._count.events > 0) {
      throw new ConflictException(
        'Venue tidak dapat dihapus karena masih digunakan oleh event',
      );
    }

    await this.prisma.venue.delete({
      where: { id },
    });

    return { message: 'Venue berhasil dihapus' };
  }
}
