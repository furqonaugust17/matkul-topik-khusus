import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateVenueCommand } from './create-venue.command';
import { PrismaService } from '../../../../prisma/prisma.service';

@CommandHandler(CreateVenueCommand)
export class CreateVenueHandler implements ICommandHandler<CreateVenueCommand> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(command: CreateVenueCommand) {
    const { dto } = command;

    return this.prisma.venue.create({
      data: {
        name: dto.name,
        address: dto.address,
        capacity: dto.capacity,
      },
    });
  }
}
