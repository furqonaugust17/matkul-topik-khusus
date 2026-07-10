import { UpdateVenueDto } from '../../dto/update-venue.dto';

export class UpdateVenueCommand {
  constructor(
    public readonly id: string,
    public readonly dto: UpdateVenueDto,
  ) {}
}
