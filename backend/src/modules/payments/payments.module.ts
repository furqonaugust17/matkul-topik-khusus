import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { SimulatePaymentHandler } from './commands/simulate-payment/simulate-payment.handler';
import { SimulateWebhookHandler } from './commands/simulate-webhook/simulate-webhook.handler';
import { GetPaymentHandler } from './queries/get-payment/get-payment.handler';
import { PaymentCompletedHandler } from './events/payment-completed.handler';
import { OrderCancelledHandler } from './events/order-cancelled.handler';

const EventHandlers = [
  PaymentCompletedHandler,
  OrderCancelledHandler,
];

const CommandHandlers = [
  SimulatePaymentHandler,
  SimulateWebhookHandler,
];

const QueryHandlers = [
  GetPaymentHandler,
];

@Module({
  imports: [CqrsModule, PrismaModule],
  controllers: [PaymentsController],
  providers: [
    PaymentsService,
    ...CommandHandlers,
    ...QueryHandlers,
    ...EventHandlers,
  ],
})
export class PaymentsModule {}
