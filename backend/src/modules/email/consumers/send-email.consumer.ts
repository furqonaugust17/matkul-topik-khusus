import { Injectable, Logger, Inject } from '@nestjs/common';
import { RabbitSubscribe } from '@golevelup/nestjs-rabbitmq';
import { BaseConsumer } from '../../rabbitmq/base.consumer';
import type { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { PrismaService } from '../../../prisma/prisma.service';
import { EmailService } from '../email.service';
import { BaseEventPayload } from '../../rabbitmq/rabbitmq-producer.service';
import { NotificationType, NotificationStatus } from '@prisma/client';
import { orderConfirmationTemplate } from '../templates/order-confirmation.template';
import { ticketIssuedTemplate } from '../templates/ticket-issued.template';
import { emailVerificationTemplate } from '../templates/email-verification.template';
import { resetPasswordTemplate } from '../templates/reset-password.template';

export interface SendEmailPayload extends BaseEventPayload {
  type: NotificationType;
  to: string;
  userId: string;
  data: any;
}

@Injectable()
export class SendEmailConsumer extends BaseConsumer {
  protected readonly logger = new Logger(SendEmailConsumer.name);

  constructor(
    @Inject(CACHE_MANAGER) cacheManager: Cache,
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
  ) {
    super(cacheManager);
  }

  @RabbitSubscribe({
    exchange: 'eventhub.exchange',
    routingKey: 'email.send',
    queue: 'email.send',
    queueOptions: {
      deadLetterExchange: 'eventhub.dlx',
      deadLetterRoutingKey: 'email.send.dlq',
    },
  })
  public async subscribe(payload: SendEmailPayload) {
    return this.consume(payload);
  }

  async handle(payload: SendEmailPayload): Promise<void> {
    const { type, to, userId, data } = payload;
    let subject = '';
    let html = '';

    switch (type) {
      case NotificationType.ORDER_CONFIRMATION:
        subject = `Konfirmasi Pesanan #${data.orderId}`;
        html = orderConfirmationTemplate(data);
        break;
      case NotificationType.TICKET_ISSUED:
        subject = `Tiket Anda untuk ${data.eventTitle}`;
        html = ticketIssuedTemplate(data);
        break;
      case NotificationType.EMAIL_VERIFICATION:
        subject = 'Verifikasi Email EventHub';
        html = emailVerificationTemplate(data);
        break;
      case NotificationType.RESET_PASSWORD:
        subject = 'Reset Password EventHub';
        html = resetPasswordTemplate(data);
        break;
      default:
        throw new Error(`Unknown email type: ${type}`);
    }

    try {
      await this.emailService.sendEmail({
        to,
        subject,
        html,
      });

      await this.prisma.notification.create({
        data: {
          userId,
          type,
          subject,
          content: html,
          status: NotificationStatus.SENT,
          sentAt: new Date(),
        },
      });

      this.logger.log(`Successfully sent ${type} email to ${to}`);
    } catch (error) {
      this.logger.error(
        `Failed to send ${type} email to ${to}: ${(error as Error).message}`,
      );

      await this.prisma.notification.create({
        data: {
          userId,
          type,
          subject,
          content: html,
          status: NotificationStatus.FAILED,
        },
      });

      throw error; // Let BaseConsumer handle retry
    }
  }
}
