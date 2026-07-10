import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CheckInTicketCommand } from './check-in-ticket.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import { QrTokenService } from '../../qr-token.service';
import { RabbitMQProducerService } from '../../../rabbitmq/rabbitmq-producer.service';
import { ForbiddenException, NotFoundException, Logger } from '@nestjs/common';
import { Role, TicketStatus } from '@prisma/client';

@CommandHandler(CheckInTicketCommand)
export class CheckInTicketHandler implements ICommandHandler<CheckInTicketCommand> {
  private readonly logger = new Logger(CheckInTicketHandler.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly qrTokenService: QrTokenService,
    private readonly rabbitmqProducer: RabbitMQProducerService,
  ) {}

  async execute(command: CheckInTicketCommand) {
    const { qrToken, userId, userRole } = command;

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

    // Atomic update to prevent race conditions
    const updateResult = await this.prisma.ticket.updateMany({
      where: {
        id: ticketId,
        status: TicketStatus.ISSUED,
      },
      data: {
        status: TicketStatus.USED,
        usedAt: new Date(),
      },
    });

    if (updateResult.count === 0) {
      // Means another scan already checked it in concurrently
      const updatedTicket = await this.prisma.ticket.findUnique({
        where: { id: ticketId },
      });
      return {
        status: 'ALREADY_USED',
        message: 'Tiket baru saja digunakan',
        usedAt: updatedTicket?.usedAt,
      };
    }

    // Log the successful check-in via event
    await this.rabbitmqProducer.publishTicketCheckedIn({
      ticketId,
      eventId: event.id,
      checkedInAt: new Date(),
    });

    return {
      status: 'VALID',
      message: 'Check-in berhasil',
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
