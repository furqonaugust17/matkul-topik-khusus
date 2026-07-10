import {
  IsNotEmpty,
  MaxLength,
  IsOptional,
  IsNumber,
  Min,
  IsInt,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTicketTypeDto {
  @ApiProperty({
    description: 'Ticket name (e.g., VIP, Regular)',
    maxLength: 100,
  })
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({ description: 'Ticket description', maxLength: 500 })
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @ApiProperty({ description: 'Ticket price (can be 0 for free)', minimum: 0 })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ description: 'Total stock for this ticket type', minimum: 1 })
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  stockTotal: number;
}
