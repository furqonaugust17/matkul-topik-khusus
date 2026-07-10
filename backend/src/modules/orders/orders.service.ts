import { Injectable } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateOrderDto } from './dto/create-order.dto';
import { GetOrderHistoryDto } from './dto/get-order-history.dto';
import { GetEventOrdersDto } from './dto/get-event-orders.dto';
import { ListOrdersDto } from './dto/list-orders.dto';
import { CreateOrderCommand } from './commands/create-order/create-order.command';
import { CancelOrderCommand } from './commands/cancel-order/cancel-order.command';
import { GetOrderQuery } from './queries/get-order/get-order.query';
import { GetOrderHistoryQuery } from './queries/get-order-history/get-order-history.query';
import { GetEventOrdersQuery } from './queries/get-event-orders/get-event-orders.query';
import { ListOrdersQuery } from './queries/list-orders/list-orders.query';
import { Role } from '@prisma/client';

@Injectable()
export class OrdersService {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  createOrder(dto: CreateOrderDto, userId: string) {
    return this.commandBus.execute(new CreateOrderCommand(dto, userId));
  }

  cancelOrder(orderId: string, userId: string, userRole: Role) {
    return this.commandBus.execute(
      new CancelOrderCommand(orderId, userId, userRole),
    );
  }

  getOrder(orderId: string, userId: string, userRole: Role) {
    return this.queryBus.execute(new GetOrderQuery(orderId, userId, userRole));
  }

  getOrderHistory(userId: string, dto: GetOrderHistoryDto) {
    return this.queryBus.execute(new GetOrderHistoryQuery(userId, dto));
  }

  getEventOrders(
    eventId: string,
    dto: GetEventOrdersDto,
    userId: string,
    userRole: Role,
  ) {
    return this.queryBus.execute(
      new GetEventOrdersQuery(eventId, dto, userId, userRole),
    );
  }

  listAllOrders(dto: ListOrdersDto) {
    return this.queryBus.execute(new ListOrdersQuery(dto));
  }
}
