import { GetEventOrdersDto } from '../../dto/get-event-orders.dto';
import { Role } from '@prisma/client';

export class GetEventOrdersQuery {
  constructor(
    public readonly eventId: string,
    public readonly dto: GetEventOrdersDto,
    public readonly userId: string,
    public readonly userRole: Role,
  ) {}
}
