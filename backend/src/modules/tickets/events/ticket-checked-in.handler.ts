import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { TicketCheckedInEvent } from './ticket-checked-in.event';
import { Logger } from '@nestjs/common';
import { RabbitMQProducerService } from '../../rabbitmq/rabbitmq-producer.service';

@EventsHandler(TicketCheckedInEvent)
export class TicketCheckedInHandler implements IEventHandler<TicketCheckedInEvent> {
  private readonly logger = new Logger(TicketCheckedInHandler.name);

  constructor(private readonly rabbitmqProducer: RabbitMQProducerService) {}

  async handle(event: TicketCheckedInEvent) {
    this.logger.debug(
      `TicketCheckedInEvent received for ticket ${event.ticketId}. Ready for RabbitMQ integration.`,
    );
    await this.rabbitmqProducer.publishTicketCheckedIn({
      ticketId: event.ticketId,
    });
  }
}
