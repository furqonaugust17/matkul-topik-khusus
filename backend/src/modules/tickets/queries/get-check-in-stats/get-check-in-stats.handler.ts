import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetCheckInStatsQuery } from './get-check-in-stats.query';
import { PrismaService } from '../../../../prisma/prisma.service';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Role, TicketStatus } from '@prisma/client';

@QueryHandler(GetCheckInStatsQuery)
export class GetCheckInStatsHandler implements IQueryHandler<GetCheckInStatsQuery> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: GetCheckInStatsQuery) {
    const { eventId, userId, userRole } = query;

    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        ticketTypes: true,
      },
    });

    if (!event) {
      throw new NotFoundException('Event tidak ditemukan');
    }

    if (userRole === Role.ORGANIZER && event.organizerId !== userId) {
      throw new ForbiddenException(
        'Anda tidak memiliki akses untuk melihat statistik event ini',
      );
    }

    const ticketTypeIds = event.ticketTypes.map((tt) => tt.id);

    const [totalTickets, checkedInTickets, ticketsByStatus] = await Promise.all(
      [
        this.prisma.ticket.count({
          where: { orderItem: { ticketTypeId: { in: ticketTypeIds } } },
        }),
        this.prisma.ticket.count({
          where: {
            orderItem: { ticketTypeId: { in: ticketTypeIds } },
            status: TicketStatus.USED,
          },
        }),
        this.prisma.ticket.groupBy({
          by: ['status'],
          where: { orderItem: { ticketTypeId: { in: ticketTypeIds } } },
          _count: { id: true },
        }),
      ],
    );

    // Also get stats grouped by ticketType
    const ticketsByType = await this.prisma.ticket.findMany({
      where: { orderItem: { ticketTypeId: { in: ticketTypeIds } } },
      include: { orderItem: { include: { ticketType: true } } },
    });

    const byTicketTypeMap = new Map<
      string,
      { total: number; checkedIn: number }
    >();
    for (const tt of event.ticketTypes) {
      byTicketTypeMap.set(tt.name, { total: 0, checkedIn: 0 });
    }

    for (const ticket of ticketsByType) {
      const typeName = ticket.orderItem.ticketType.name;
      const stats = byTicketTypeMap.get(typeName)!;
      stats.total += 1;
      if (ticket.status === TicketStatus.USED) {
        stats.checkedIn += 1;
      }
    }

    const byTicketType = Array.from(byTicketTypeMap.entries()).map(
      ([name, stats]) => ({
        name,
        ...stats,
      }),
    );

    return {
      eventId: event.id,
      eventTitle: event.title,
      totalTickets,
      checkedIn: checkedInTickets,
      remaining: totalTickets - checkedInTickets,
      checkedInPercentage:
        totalTickets > 0 ? (checkedInTickets / totalTickets) * 100 : 0,
      byTicketType,
    };
  }
}
