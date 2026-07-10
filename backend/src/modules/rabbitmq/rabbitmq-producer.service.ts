import { Injectable, Logger } from '@nestjs/common';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { v4 as uuidv4 } from 'uuid';

export interface BaseEventPayload {
  messageId: string;
  timestamp: string;
  correlationId: string;
  payload: any;
}

@Injectable()
export class RabbitMQProducerService {
  private readonly logger = new Logger(RabbitMQProducerService.name);

  constructor(private readonly amqpConnection: AmqpConnection) {}

  private async publish(
    routingKey: string,
    payload: any,
    correlationId?: string,
  ): Promise<void> {
    const eventPayload: BaseEventPayload = {
      messageId: uuidv4(),
      timestamp: new Date().toISOString(),
      correlationId: correlationId || uuidv4(),
      payload,
    };

    try {
      await this.amqpConnection.publish(
        'eventhub.exchange',
        routingKey,
        eventPayload,
      );
      this.logger.debug(
        `Published message to ${routingKey}: ${eventPayload.messageId}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to publish message to ${routingKey}: ${error.message}`,
        error.stack,
      );
    }
  }

  async publishOrderCreated(
    payload: any,
    correlationId?: string,
  ): Promise<void> {
    await this.publish('order.created', payload, correlationId);
  }

  async publishOrderExpired(
    payload: any,
    correlationId?: string,
  ): Promise<void> {
    await this.publish('order.expired', payload, correlationId);
  }

  async publishOrderCancelled(
    payload: any,
    correlationId?: string,
  ): Promise<void> {
    await this.publish('order.cancelled', payload, correlationId);
  }

  async publishPaymentCompleted(
    payload: any,
    correlationId?: string,
  ): Promise<void> {
    await this.publish('payment.completed', payload, correlationId);
  }

  async publishGenerateTicket(
    payload: any,
    correlationId?: string,
  ): Promise<void> {
    await this.publish('ticket.generate', payload, correlationId);
  }

  async publishTicketCheckedIn(
    payload: any,
    correlationId?: string,
  ): Promise<void> {
    await this.publish('ticket.checkedin', payload, correlationId);
  }

  async publishSendEmail(payload: any, correlationId?: string): Promise<void> {
    await this.publish('email.send', payload, correlationId);
  }

  async publishUpdateDashboard(
    payload: any,
    correlationId?: string,
  ): Promise<void> {
    await this.publish('dashboard.update', payload, correlationId);
  }
}
