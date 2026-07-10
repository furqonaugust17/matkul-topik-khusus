import { Injectable } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { SimulatePaymentDto } from './dto/simulate-payment.dto';
import { SimulateWebhookDto } from './dto/simulate-webhook.dto';
import { SimulatePaymentCommand } from './commands/simulate-payment/simulate-payment.command';
import { SimulateWebhookCommand } from './commands/simulate-webhook/simulate-webhook.command';
import { GetPaymentQuery } from './queries/get-payment/get-payment.query';
import { Role } from '@prisma/client';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  simulatePayment(orderId: string, userId: string, dto: SimulatePaymentDto) {
    return this.commandBus.execute(
      new SimulatePaymentCommand(orderId, userId, dto),
    );
  }

  simulateWebhook(dto: SimulateWebhookDto) {
    return this.commandBus.execute(new SimulateWebhookCommand(dto));
  }

  getPayment(orderId: string, userId: string, userRole: Role) {
    return this.queryBus.execute(
      new GetPaymentQuery(orderId, userId, userRole),
    );
  }
}
