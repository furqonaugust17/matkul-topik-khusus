import { Role } from '@prisma/client';

export class CancelOrderCommand {
  constructor(
    public readonly orderId: string,
    public readonly userId: string,
    public readonly userRole: Role,
  ) {}
}
