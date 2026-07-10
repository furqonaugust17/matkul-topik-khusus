import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { TicketCheckedInEvent } from './ticket-checked-in.event';
import { Logger } from '@nestjs/common';

@EventsHandler(TicketCheckedInEvent)
export class TicketCheckedInHandler implements IEventHandler<TicketCheckedInEvent> {
  private readonly logger = new Logger(TicketCheckedInHandler.name);

  handle(event: TicketCheckedInEvent) {
    this.logger.debug(`TicketCheckedInEvent received for ticket ${event.ticketId}. Ready for RabbitMQ integration.`);
    // TODO: Phase 5 - Publish to RabbitMQ
  }
}
