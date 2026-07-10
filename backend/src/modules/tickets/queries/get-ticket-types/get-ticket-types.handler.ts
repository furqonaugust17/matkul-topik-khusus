import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetTicketTypesQuery } from './get-ticket-types.query';
import { PrismaService } from '../../../../prisma/prisma.service';

@QueryHandler(GetTicketTypesQuery)
export class GetTicketTypesHandler implements IQueryHandler<GetTicketTypesQuery> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: GetTicketTypesQuery) {
    const { eventId } = query;

    return this.prisma.ticketType.findMany({
      where: { eventId },
      select: {
        id: true,
        eventId: true,
        name: true,
        description: true,
        price: true,
        stockTotal: true,
        stockAvailable: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }
}
