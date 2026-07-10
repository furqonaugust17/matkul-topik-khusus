import { CreateTicketTypeDto } from '../../dto/create-ticket-type.dto';
import { Role } from '@prisma/client';

export class CreateTicketTypeCommand {
  constructor(
    public readonly eventId: string,
    public readonly dto: CreateTicketTypeDto,
    public readonly userId: string,
    public readonly userRole: Role,
  ) {}
}
