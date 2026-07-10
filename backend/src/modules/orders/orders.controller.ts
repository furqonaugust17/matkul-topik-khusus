import { Controller, Post, Body } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Auth } from '../../common/decorators/auth.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { SkipThrottle, Throttle } from '@nestjs/throttler';

@ApiTags('Orders')
@Controller('api/v1/orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post('checkout')
  @Auth(Role.CUSTOMER)
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // max 5 requests per 60 seconds
  @ApiOperation({ summary: 'Checkout and create a new order (reservasi tiket)' })
  @ApiResponse({ status: 201, description: 'Order successfully created with PENDING status' })
  @ApiResponse({ status: 400, description: 'Bad Request / Stock Depleted / Invalid Event' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden (Not customer or email unverified)' })
  @ApiResponse({ status: 409, description: 'Conflict (optimistic lock failure)' })
  create(
    @Body() createOrderDto: CreateOrderDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.ordersService.createOrder(createOrderDto, userId);
  }
}
