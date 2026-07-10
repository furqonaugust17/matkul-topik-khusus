import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { CreateOrderHandler } from './commands/create-order/create-order.handler';
import { CancelOrderHandler } from './commands/cancel-order/cancel-order.handler';
import { GetOrderHandler } from './queries/get-order/get-order.handler';
import { GetOrderHistoryHandler } from './queries/get-order-history/get-order-history.handler';
import { GetEventOrdersHandler } from './queries/get-event-orders/get-event-orders.handler';
import { ListOrdersHandler } from './queries/list-orders/list-orders.handler';
import { OrderCreatedHandler } from './events/order-created.handler';
import { OrderExpiredHandler } from './events/order-expired.handler';
import { OrderExpiryCron } from './orders.cron';

const CommandHandlers = [
  CreateOrderHandler,
  CancelOrderHandler,
];

const QueryHandlers = [
  GetOrderHandler,
  GetOrderHistoryHandler,
  GetEventOrdersHandler,
  ListOrdersHandler,
];

const EventHandlers = [
  OrderCreatedHandler,
  OrderExpiredHandler,
];

@Module({
  imports: [CqrsModule, PrismaModule],
  controllers: [OrdersController],
  providers: [
    OrdersService,
    OrderExpiryCron,
    ...CommandHandlers,
    ...QueryHandlers,
    ...EventHandlers,
  ],
})
export class OrdersModule {}
