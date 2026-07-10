import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { CreateOrderHandler } from './commands/create-order/create-order.handler';

const CommandHandlers = [
  CreateOrderHandler,
];

@Module({
  imports: [CqrsModule, PrismaModule],
  controllers: [OrdersController],
  providers: [
    OrdersService,
    ...CommandHandlers,
  ],
})
export class OrdersModule {}
