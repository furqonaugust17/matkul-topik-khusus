import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { OrderExpiredEvent } from './order-expired.event';
import { Logger } from '@nestjs/common';

@EventsHandler(OrderExpiredEvent)
export class OrderExpiredHandler implements IEventHandler<OrderExpiredEvent> {
  private readonly logger = new Logger(OrderExpiredHandler.name);

  handle(event: OrderExpiredEvent) {
    this.logger.debug(`OrderExpiredEvent received for order ${event.orderId}. Ready for RabbitMQ integration.`);
    // TODO: Phase 5 - Publish to RabbitMQ
  }
}
