import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { OrderCreatedEvent } from './order-created.event';
import { Logger } from '@nestjs/common';

@EventsHandler(OrderCreatedEvent)
export class OrderCreatedHandler implements IEventHandler<OrderCreatedEvent> {
  private readonly logger = new Logger(OrderCreatedHandler.name);

  handle(event: OrderCreatedEvent) {
    this.logger.debug(`OrderCreatedEvent received for order ${event.orderId}. Ready for RabbitMQ integration.`);
    // TODO: Phase 5 - Publish to RabbitMQ
  }
}
