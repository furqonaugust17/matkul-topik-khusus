import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsOptional, IsUUID } from 'class-validator';

export enum GroupBy {
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
}

export class GetSalesDto {
  @ApiProperty({
    description: 'Start date for sales report',
    example: '2026-07-01T00:00:00Z',
  })
  @IsDateString()
  dateFrom: string;

  @ApiProperty({
    description: 'End date for sales report',
    example: '2026-07-31T23:59:59Z',
  })
  @IsDateString()
  dateTo: string;

  @ApiPropertyOptional({
    description: 'Filter by specific event ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  eventId?: string;

  @ApiPropertyOptional({
    description: 'Group sales by day, week, or month',
    enum: GroupBy,
    default: GroupBy.DAY,
  })
  @IsOptional()
  @IsEnum(GroupBy)
  groupBy?: GroupBy = GroupBy.DAY;
}
