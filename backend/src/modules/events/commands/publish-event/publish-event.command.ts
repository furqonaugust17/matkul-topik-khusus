import { Role } from '@prisma/client';

export class PublishEventCommand {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly userRole: Role,
  ) {}
}
