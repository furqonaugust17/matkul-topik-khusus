import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { VenuesService } from './venues.service';
import { VenuesController } from './venues.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { CreateVenueHandler } from './commands/create-venue/create-venue.handler';
import { UpdateVenueHandler } from './commands/update-venue/update-venue.handler';
import { DeleteVenueHandler } from './commands/delete-venue/delete-venue.handler';
import { GetVenuesHandler } from './queries/get-venues/get-venues.handler';
import { GetVenueByIdHandler } from './queries/get-venue-by-id/get-venue-by-id.handler';

const CommandHandlers = [
  CreateVenueHandler,
  UpdateVenueHandler,
  DeleteVenueHandler,
];

const QueryHandlers = [
  GetVenuesHandler,
  GetVenueByIdHandler,
];

@Module({
  imports: [CqrsModule, PrismaModule],
  controllers: [VenuesController],
  providers: [
    VenuesService,
    ...CommandHandlers,
    ...QueryHandlers,
  ],
})
export class VenuesModule {}
