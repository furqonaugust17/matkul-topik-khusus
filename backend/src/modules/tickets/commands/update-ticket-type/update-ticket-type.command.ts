import { UpdateTicketTypeDto } from '../../dto/update-ticket-type.dto';
import { Role } from '@prisma/client';

export class UpdateTicketTypeCommand {
  constructor(
    public readonly eventId: string,
    public readonly ticketTypeId: string,
    public readonly dto: UpdateTicketTypeDto,
    public readonly userId: string,
    public readonly userRole: Role,
  ) {}
}
