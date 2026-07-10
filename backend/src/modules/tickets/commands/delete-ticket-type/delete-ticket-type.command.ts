import { Role } from '@prisma/client';

export class DeleteTicketTypeCommand {
  constructor(
    public readonly eventId: string,
    public readonly ticketTypeId: string,
    public readonly userId: string,
    public readonly userRole: Role,
  ) {}
}
