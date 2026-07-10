import { IsOptional, MaxLength, IsNumber, Min, IsInt } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateTicketTypeDto {
  @ApiPropertyOptional({ description: 'Ticket name', maxLength: 100 })
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ description: 'Ticket description', maxLength: 500 })
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({ description: 'Ticket price', minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiPropertyOptional({ description: 'Total stock', minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  stockTotal?: number;
}
