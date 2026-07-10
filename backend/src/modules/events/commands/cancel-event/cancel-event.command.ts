import { Role } from '@prisma/client';

export class CancelEventCommand {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly userRole: Role,
  ) {}
}
