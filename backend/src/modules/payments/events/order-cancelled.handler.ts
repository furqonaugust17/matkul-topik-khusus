import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { OrderCancelledEvent } from './order-cancelled.event';
import { Logger } from '@nestjs/common';
import { RabbitMQProducerService } from '../../rabbitmq/rabbitmq-producer.service';

@EventsHandler(OrderCancelledEvent)
export class OrderCancelledHandler implements IEventHandler<OrderCancelledEvent> {
  private readonly logger = new Logger(OrderCancelledHandler.name);

  constructor(private readonly rabbitmqProducer: RabbitMQProducerService) {}

  async handle(event: OrderCancelledEvent) {
    this.logger.debug(
      `OrderCancelledEvent received for order ${event.orderId}. Ready for RabbitMQ integration.`,
    );

    await this.rabbitmqProducer.publishOrderCancelled({
      orderId: event.orderId,
      reason: event.reason,
    });
    await this.rabbitmqProducer.publishUpdateDashboard({
      event: 'order.cancelled',
      orderId: event.orderId,
    });
  }
}
