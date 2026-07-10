import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum PaymentSimulationStatus {
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
}

export class SimulatePaymentDto {
  @ApiProperty({
    description: 'Simulated result of the payment',
    enum: PaymentSimulationStatus,
  })
  @IsEnum(PaymentSimulationStatus)
  status: PaymentSimulationStatus;

  @ApiPropertyOptional({
    description: 'Payment method used',
    example: 'BANK_TRANSFER',
  })
  @IsOptional()
  @IsString()
  method?: string;
}
