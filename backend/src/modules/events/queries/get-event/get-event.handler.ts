import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetEventQuery } from './get-event.query';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

@QueryHandler(GetEventQuery)
export class GetEventHandler implements IQueryHandler<GetEventQuery> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: GetEventQuery) {
    const { id } = query;

    const event = await this.prisma.event.findUnique({
      where: { id, isDeleted: false },
      include: {
        category: true,
        venue: true,
        organizer: {
          select: { id: true, name: true, email: true },
        },
        ticketTypes: true,
      },
    });

    if (!event) {
      throw new NotFoundException('Event tidak ditemukan');
    }

    return event;
  }
}
