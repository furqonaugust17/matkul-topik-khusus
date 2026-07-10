import { SearchEventsDto } from '../../dto/search-events.dto';

export class SearchEventsQuery {
  constructor(public readonly dto: SearchEventsDto) {}
}
