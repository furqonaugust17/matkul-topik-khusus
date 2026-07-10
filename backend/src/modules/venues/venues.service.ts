import { Injectable } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateVenueDto } from './dto/create-venue.dto';
import { UpdateVenueDto } from './dto/update-venue.dto';
import { GetVenuesDto } from './dto/get-venues.dto';
import { CreateVenueCommand } from './commands/create-venue/create-venue.command';
import { UpdateVenueCommand } from './commands/update-venue/update-venue.command';
import { DeleteVenueCommand } from './commands/delete-venue/delete-venue.command';
import { GetVenuesQuery } from './queries/get-venues/get-venues.query';
import { GetVenueByIdQuery } from './queries/get-venue-by-id/get-venue-by-id.query';

@Injectable()
export class VenuesService {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  createVenue(dto: CreateVenueDto) {
    return this.commandBus.execute(new CreateVenueCommand(dto));
  }

  getVenues(dto: GetVenuesDto) {
    return this.queryBus.execute(new GetVenuesQuery(dto));
  }

  getVenueById(id: string) {
    return this.queryBus.execute(new GetVenueByIdQuery(id));
  }

  updateVenue(id: string, dto: UpdateVenueDto) {
    return this.commandBus.execute(new UpdateVenueCommand(id, dto));
  }

  deleteVenue(id: string) {
    return this.commandBus.execute(new DeleteVenueCommand(id));
  }
}
