import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { OrderExpiredEvent } from './order-expired.event';
import { Logger } from '@nestjs/common';
import { RabbitMQProducerService } from '../../rabbitmq/rabbitmq-producer.service';

@EventsHandler(OrderExpiredEvent)
export class OrderExpiredHandler implements IEventHandler<OrderExpiredEvent> {
  private readonly logger = new Logger(OrderExpiredHandler.name);

  constructor(private readonly rabbitmqProducer: RabbitMQProducerService) {}

  async handle(event: OrderExpiredEvent) {
    this.logger.debug(
      `OrderExpiredEvent received for order ${event.orderId}. Ready for RabbitMQ integration.`,
    );
    await this.rabbitmqProducer.publishOrderExpired({ orderId: event.orderId });
    await this.rabbitmqProducer.publishUpdateDashboard({
      event: 'order.expired',
      orderId: event.orderId,
    });
  }
}
