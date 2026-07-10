import { CreateVenueDto } from '../../dto/create-venue.dto';

export class CreateVenueCommand {
  constructor(public readonly dto: CreateVenueDto) {}
}
