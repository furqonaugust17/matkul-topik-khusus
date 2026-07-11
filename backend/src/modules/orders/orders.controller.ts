import {
  Controller,
  Post,
  Body,
  Get,
  Patch,
  Param,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { GetOrderHistoryDto } from './dto/get-order-history.dto';
import { GetEventOrdersDto } from './dto/get-event-orders.dto';
import { ListOrdersDto } from './dto/list-orders.dto';
import { Auth } from '../../common/decorators/auth.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';

@ApiTags('Orders')
@Controller('api/v1/orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post('checkout')
  @Auth(Role.CUSTOMER)
  @Throttle({ checkout: { limit: process.env.NODE_ENV === 'test' ? 1000 : 5, ttl: 60000 } }) // max 5 requests per 60 seconds
  @ApiOperation({
    summary: 'Checkout and create a new order (reservasi tiket)',
  })
  @ApiResponse({
    status: 201,
    description: 'Order successfully created with PENDING status',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request / Stock Depleted / Invalid Event',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden (Not customer or email unverified)',
  })
  @ApiResponse({
    status: 409,
    description: 'Conflict (optimistic lock failure)',
  })
  create(
    @Body() createOrderDto: CreateOrderDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.ordersService.createOrder(createOrderDto, userId);
  }

  @Patch(':id/cancel')
  @Auth(Role.CUSTOMER)
  @ApiOperation({ summary: 'Cancel a pending order (Customer)' })
  @ApiResponse({ status: 200, description: 'Order successfully cancelled' })
  @ApiResponse({
    status: 400,
    description: 'Only PENDING orders can be cancelled',
  })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  cancel(
    @Param('id', ParseUUIDPipe) orderId: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: Role,
  ) {
    return this.ordersService.cancelOrder(orderId, userId, userRole);
  }

  @Get('my-orders')
  @Auth(Role.CUSTOMER)
  @ApiOperation({ summary: 'Get order history for current customer' })
  @ApiResponse({ status: 200, description: 'Returns paginated list of orders' })
  getMyOrders(
    @Query() query: GetOrderHistoryDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.ordersService.getOrderHistory(userId, query);
  }

  @Get('events/:eventId')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER)
  @ApiOperation({
    summary: 'Get all orders for a specific event (Organizer/Admin)',
  })
  @ApiResponse({ status: 200, description: 'Returns paginated list of orders' })
  getEventOrders(
    @Param('eventId', ParseUUIDPipe) eventId: string,
    @Query() query: GetEventOrdersDto,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: Role,
  ) {
    return this.ordersService.getEventOrders(eventId, query, userId, userRole);
  }

  @Get()
  @Auth(Role.SUPER_ADMIN, Role.ADMIN)
  @ApiOperation({ summary: 'List all orders across the system (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Returns paginated list of all orders',
  })
  listAllOrders(@Query() query: ListOrdersDto) {
    return this.ordersService.listAllOrders(query);
  }

  @Get(':id')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER, Role.CUSTOMER)
  @ApiOperation({ summary: 'Get specific order detail' })
  @ApiResponse({ status: 200, description: 'Returns order detail' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  findOne(
    @Param('id', ParseUUIDPipe) orderId: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: Role,
  ) {
    return this.ordersService.getOrder(orderId, userId, userRole);
  }
}
