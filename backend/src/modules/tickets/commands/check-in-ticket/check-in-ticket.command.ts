import { Role } from '@prisma/client';

export class CheckInTicketCommand {
  constructor(
    public readonly qrToken: string,
    public readonly userId: string,
    public readonly userRole: Role,
  ) {}
}
