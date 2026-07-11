import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  ParseUUIDPipe,
  HttpCode,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { SimulatePaymentDto } from './dto/simulate-payment.dto';
import { SimulateWebhookDto } from './dto/simulate-webhook.dto';
import { Auth } from '../../common/decorators/auth.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Payments')
@Controller('api/v1/payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post(':orderId/simulate')
  @HttpCode(200)
  @Auth(Role.CUSTOMER)
  @ApiOperation({ summary: 'Simulate a payment for an order' })
  @ApiResponse({ status: 200, description: 'Payment simulated successfully' })
  simulatePayment(
    @Param('orderId', ParseUUIDPipe) orderId: string,
    @Body() dto: SimulatePaymentDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.paymentsService.simulatePayment(orderId, userId, dto);
  }

  @Post('webhook/simulate')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Simulate a webhook callback from a payment gateway',
  })
  @ApiResponse({ status: 200, description: 'Webhook simulated successfully' })
  simulateWebhook(@Body() dto: SimulateWebhookDto) {
    return this.paymentsService.simulateWebhook(dto);
  }

  @Get(':orderId')
  @Auth(Role.CUSTOMER, Role.ORGANIZER, Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get payment status by order ID' })
  @ApiResponse({ status: 200, description: 'Returns payment details' })
  getPayment(
    @Param('orderId', ParseUUIDPipe) orderId: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: Role,
  ) {
    return this.paymentsService.getPayment(orderId, userId, userRole);
  }
}
