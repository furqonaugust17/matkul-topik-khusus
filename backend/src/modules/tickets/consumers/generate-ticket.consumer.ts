import { Injectable, Logger, Inject } from '@nestjs/common';
import { RabbitSubscribe } from '@golevelup/nestjs-rabbitmq';
import { BaseConsumer } from '../../rabbitmq/base.consumer';
import type { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { PrismaService } from '../../../prisma/prisma.service';
import { QrTokenService } from '../qr-token.service';
import {
  RabbitMQProducerService,
  BaseEventPayload,
} from '../../rabbitmq/rabbitmq-producer.service';
import { TicketStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

export interface GenerateTicketPayload extends BaseEventPayload {
  orderId: string;
  paymentId?: string;
  userId?: string;
}

@Injectable()
export class GenerateTicketConsumer extends BaseConsumer {
  protected readonly logger = new Logger(GenerateTicketConsumer.name);

  constructor(
    @Inject(CACHE_MANAGER) cacheManager: Cache,
    private readonly prisma: PrismaService,
    private readonly qrTokenService: QrTokenService,
    private readonly rabbitmqProducer: RabbitMQProducerService,
  ) {
    super(cacheManager);
  }

  @RabbitSubscribe({
    exchange: 'eventhub.exchange',
    routingKey: 'ticket.generate',
    queue: 'ticket.generate',
    queueOptions: {
      deadLetterExchange: 'eventhub.dlx',
      deadLetterRoutingKey: 'ticket.generate.dlq',
    },
  })
  public async subscribe(payload: GenerateTicketPayload) {
    return this.consume(payload);
  }

  async handle(payload: GenerateTicketPayload): Promise<void> {
    const { orderId, userId } = payload;

    this.logger.log(`Generating tickets for order ${orderId}`);

    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: true,
        orderItems: {
          include: { 
            ticketType: {
              include: { event: true }
            } 
          },
        },
      },
    });

    if (!order) {
      throw new Error(`Order ${orderId} not found`);
    }

    // Check if tickets are already generated for this order to avoid duplicates (apart from messageId idempotency)
    const existingTickets = await this.prisma.ticket.count({
      where: { orderItemId: { in: order.orderItems.map((item) => item.id) } },
    });

    if (existingTickets > 0) {
      this.logger.warn(
        `Tickets already generated for order ${orderId}. Skipping.`,
      );
      return;
    }

    const ticketsToCreate = [];
    for (const item of order.orderItems) {
      for (let i = 0; i < item.qty; i++) {
        const ticketId = uuidv4();
        const token = this.qrTokenService.signTicketToken(
          ticketId,
          item.ticketType.eventId,
          item.ticketType.id,
        );

        ticketsToCreate.push({
          id: ticketId,
          orderItemId: item.id,
          qrToken: token,
          status: TicketStatus.ISSUED,
        });
      }
    }

    if (ticketsToCreate.length > 0) {
      await this.prisma.ticket.createMany({
        data: ticketsToCreate,
      });
      this.logger.log(
        `Generated ${ticketsToCreate.length} tickets for order ${orderId}`,
      );

      // Trigger email.send after tickets are generated
      const eventTitle = order.orderItems[0]?.ticketType?.event?.title || 'EventHub';
      await this.rabbitmqProducer.publishSendEmail({
        type: 'TICKET_ISSUED',
        to: order.user.email,
        userId: order.user.id,
        data: {
          name: order.user.name,
          orderId: order.id,
          eventTitle: eventTitle,
        },
      });
      this.logger.log(`Triggered TICKET_ISSUED email for order ${orderId}`);
    }
  }
}
