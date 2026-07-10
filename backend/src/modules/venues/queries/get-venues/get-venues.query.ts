import { GetVenuesDto } from '../../dto/get-venues.dto';

export class GetVenuesQuery {
  constructor(public readonly dto: GetVenuesDto) {}
}
