import { Injectable } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateTicketTypeDto } from './dto/create-ticket-type.dto';
import { UpdateTicketTypeDto } from './dto/update-ticket-type.dto';
import { CreateTicketTypeCommand } from './commands/create-ticket-type/create-ticket-type.command';
import { UpdateTicketTypeCommand } from './commands/update-ticket-type/update-ticket-type.command';
import { DeleteTicketTypeCommand } from './commands/delete-ticket-type/delete-ticket-type.command';
import { GetTicketTypesQuery } from './queries/get-ticket-types/get-ticket-types.query';
import { Role, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { QrTokenService } from './qr-token.service';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

@Injectable()
export class TicketsService {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    private readonly prisma: PrismaService,
    private readonly qrTokenService: QrTokenService,
  ) {}

  createTicketType(
    eventId: string,
    dto: CreateTicketTypeDto,
    userId: string,
    userRole: Role,
  ) {
    return this.commandBus.execute(
      new CreateTicketTypeCommand(eventId, dto, userId, userRole),
    );
  }

  getTicketTypes(eventId: string) {
    return this.queryBus.execute(new GetTicketTypesQuery(eventId));
  }

  updateTicketType(
    eventId: string,
    ticketTypeId: string,
    dto: UpdateTicketTypeDto,
    userId: string,
    userRole: Role,
  ) {
    return this.commandBus.execute(
      new UpdateTicketTypeCommand(eventId, ticketTypeId, dto, userId, userRole),
    );
  }

  deleteTicketType(
    eventId: string,
    ticketTypeId: string,
    userId: string,
    userRole: Role,
  ) {
    return this.commandBus.execute(
      new DeleteTicketTypeCommand(eventId, ticketTypeId, userId, userRole),
    );
  }

  async getMyTickets(
    userId: string,
    page: number = 1,
    limit: number = 10,
    eventId?: string,
  ) {
    const skip = (page - 1) * limit;

    const where: Prisma.TicketWhereInput = {
      orderItem: {
        order: { userId },
      },
    };

    if (eventId) {
      where.orderItem = {
        order: { userId },
        ticketType: { eventId },
      };
    }

    const [tickets, total] = await Promise.all([
      this.prisma.ticket.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          orderItem: {
            include: {
              ticketType: {
                include: {
                  event: {
                    select: {
                      id: true,
                      title: true,
                      startDate: true,
                      venue: true,
                    },
                  },
                },
              },
            },
          },
        },
      }),
      this.prisma.ticket.count({ where }),
    ]);

    const formattedData = tickets.map((t) => ({
      id: t.id,
      status: t.status,
      qrToken: t.qrToken,
      ticketType: t.orderItem.ticketType.name,
      event: t.orderItem.ticketType.event,
    }));

    return {
      data: formattedData,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async getTicketQr(userId: string, ticketId: string): Promise<Buffer> {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id: ticketId },
      include: { orderItem: { include: { order: true } } },
    });

    if (!ticket) {
      throw new NotFoundException('Tiket tidak ditemukan');
    }

    if (ticket.orderItem.order.userId !== userId) {
      throw new ForbiddenException('Anda tidak berhak mengakses tiket ini');
    }

    return this.qrTokenService.generateQrCodeImage(ticket.qrToken);
  }
}
