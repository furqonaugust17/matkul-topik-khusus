import { Role } from '@prisma/client';

export class GetPaymentQuery {
  constructor(
    public readonly orderId: string,
    public readonly userId: string,
    public readonly userRole: Role,
  ) {}
}
