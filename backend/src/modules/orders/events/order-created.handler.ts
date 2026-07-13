import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { OrderCreatedEvent } from './order-created.event';
import { Logger } from '@nestjs/common';
import { RabbitMQProducerService } from '../../rabbitmq/rabbitmq-producer.service';
import { PrismaService } from '../../../prisma/prisma.service';

@EventsHandler(OrderCreatedEvent)
export class OrderCreatedHandler implements IEventHandler<OrderCreatedEvent> {
  private readonly logger = new Logger(OrderCreatedHandler.name);

  constructor(
    private readonly rabbitmqProducer: RabbitMQProducerService,
    private readonly prisma: PrismaService,
  ) {}

  async handle(event: OrderCreatedEvent) {
    this.logger.debug(
      `OrderCreatedEvent received for order ${event.orderId}. Ready for RabbitMQ integration.`,
    );
    await this.rabbitmqProducer.publishOrderCreated({ orderId: event.orderId });

    // Fetch order to get total amount and user info
    const order = await this.prisma.order.findUnique({
      where: { id: event.orderId },
      include: { user: true },
    });

    if (order && order.user) {
      await this.rabbitmqProducer.publishSendEmail({
        type: 'ORDER_CONFIRMATION',
        to: order.user.email,
        userId: order.user.id,
        data: {
          name: order.user.name,
          orderId: order.id,
          totalAmount: order.totalAmount.toNumber(),
        },
      });
      this.logger.debug(
        `Triggered ORDER_CONFIRMATION email for order ${event.orderId}`,
      );
    }
  }
}
