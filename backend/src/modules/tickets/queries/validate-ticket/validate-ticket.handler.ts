import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ValidateTicketQuery } from './validate-ticket.query';
import { PrismaService } from '../../../../prisma/prisma.service';
import { QrTokenService } from '../../qr-token.service';
import { ForbiddenException } from '@nestjs/common';
import { Role, TicketStatus } from '@prisma/client';

@QueryHandler(ValidateTicketQuery)
export class ValidateTicketHandler implements IQueryHandler<ValidateTicketQuery> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly qrTokenService: QrTokenService,
  ) {}

  async execute(query: ValidateTicketQuery) {
    const { qrToken, userId, userRole } = query;

    const decoded = this.qrTokenService.verifyTicketToken(qrToken);
    if (!decoded) {
      return {
        status: 'INVALID',
        message: 'QR code tidak valid atau kadaluarsa',
      };
    }

    const { ticketId } = decoded;

    const ticket = await this.prisma.ticket.findUnique({
      where: { id: ticketId },
      include: {
        orderItem: {
          include: {
            ticketType: {
              include: {
                event: true,
              },
            },
            order: {
              include: {
                user: true,
              },
            },
          },
        },
      },
    });

    if (!ticket) {
      return {
        status: 'INVALID',
        message: 'Tiket tidak ditemukan di database',
      };
    }

    // Validation for organizer ownership
    const event = ticket.orderItem.ticketType.event;
    if (userRole === Role.ORGANIZER && event.organizerId !== userId) {
      throw new ForbiddenException(
        'Anda tidak memiliki akses untuk men-scan tiket event ini',
      );
    }

    if (ticket.status === TicketStatus.USED) {
      return {
        status: 'ALREADY_USED',
        message: 'Tiket sudah digunakan',
        usedAt: ticket.usedAt,
      };
    }

    return {
      status: 'VALID',
      message: 'Tiket valid dan siap di-check-in',
      ticket: {
        id: ticket.id,
        ticketType: ticket.orderItem.ticketType.name,
        eventTitle: event.title,
        attendeeName: ticket.orderItem.order.user.name,
        attendeeEmail: ticket.orderItem.order.user.email,
      },
    };
  }
}
