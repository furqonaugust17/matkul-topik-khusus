import { Role } from '@prisma/client';

export class GetCheckInStatsQuery {
  constructor(
    public readonly eventId: string,
    public readonly userId: string,
    public readonly userRole: Role,
  ) {}
}
