import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { PaymentCompletedEvent } from './payment-completed.event';
import { Logger } from '@nestjs/common';
import { RabbitMQProducerService } from '../../rabbitmq/rabbitmq-producer.service';

@EventsHandler(PaymentCompletedEvent)
export class PaymentCompletedHandler implements IEventHandler<PaymentCompletedEvent> {
  private readonly logger = new Logger(PaymentCompletedHandler.name);

  constructor(private readonly rabbitmqProducer: RabbitMQProducerService) {}

  async handle(event: PaymentCompletedEvent) {
    this.logger.debug(
      `PaymentCompletedEvent received for order ${event.orderId}. Ready for RabbitMQ integration.`,
    );

    // publishPaymentCompleted, publishGenerateTicket, publishSendEmail
    const payload = {
      orderId: event.orderId,
      paymentId: event.paymentId,
      userId: event.userId,
    };

    await this.rabbitmqProducer.publishPaymentCompleted(payload);
    await this.rabbitmqProducer.publishGenerateTicket(payload);
    await this.rabbitmqProducer.publishSendEmail({
      ...payload,
      template: 'payment-success',
    });
    await this.rabbitmqProducer.publishUpdateDashboard({
      event: 'payment.completed',
      orderId: event.orderId,
    });
  }
}
