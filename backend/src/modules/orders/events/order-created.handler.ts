import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { OrderCreatedEvent } from './order-created.event';
import { Logger } from '@nestjs/common';
import { RabbitMQProducerService } from '../../rabbitmq/rabbitmq-producer.service';

@EventsHandler(OrderCreatedEvent)
export class OrderCreatedHandler implements IEventHandler<OrderCreatedEvent> {
  private readonly logger = new Logger(OrderCreatedHandler.name);

  constructor(private readonly rabbitmqProducer: RabbitMQProducerService) {}

  async handle(event: OrderCreatedEvent) {
    this.logger.debug(
      `OrderCreatedEvent received for order ${event.orderId}. Ready for RabbitMQ integration.`,
    );
    await this.rabbitmqProducer.publishOrderCreated({ orderId: event.orderId });
  }
}
