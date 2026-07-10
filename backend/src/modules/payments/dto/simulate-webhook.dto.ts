import { IsEnum, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PaymentSimulationStatus } from './simulate-payment.dto';

export class SimulateWebhookDto {
  @ApiProperty({ description: 'ID of the order' })
  @IsUUID()
  orderId: string;

  @ApiProperty({ description: 'Idempotency key associated with the payment' })
  @IsUUID()
  idempotencyKey: string;

  @ApiProperty({
    description: 'Status of the payment from external gateway',
    enum: PaymentSimulationStatus,
  })
  @IsEnum(PaymentSimulationStatus)
  status: PaymentSimulationStatus;
}
