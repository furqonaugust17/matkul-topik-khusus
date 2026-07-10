import { GetMyEventsDto } from '../../dto/get-my-events.dto';

export class GetMyEventsQuery {
  constructor(
    public readonly dto: GetMyEventsDto,
    public readonly userId: string,
  ) {}
}
