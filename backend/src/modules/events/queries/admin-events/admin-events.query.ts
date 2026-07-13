import { SearchEventsDto } from '../../dto/search-events.dto';

export class AdminEventsQuery {
  constructor(public readonly dto: SearchEventsDto) {}
}
