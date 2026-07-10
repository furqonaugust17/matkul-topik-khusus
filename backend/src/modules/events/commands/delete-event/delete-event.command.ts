import { Role } from '@prisma/client';

export class DeleteEventCommand {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly userRole: Role,
  ) {}
}
