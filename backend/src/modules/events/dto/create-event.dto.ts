import {
  IsNotEmpty,
  MaxLength,
  IsUUID,
  IsDateString,
  IsOptional,
  IsUrl,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateEventDto {
  @ApiProperty({ description: 'Event title', maxLength: 200 })
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @ApiProperty({ description: 'Event description', maxLength: 5000 })
  @IsNotEmpty()
  @MaxLength(5000)
  description: string;

  @ApiProperty({ description: 'Category ID' })
  @IsNotEmpty()
  @IsUUID()
  categoryId: string;

  @ApiProperty({ description: 'Venue ID' })
  @IsNotEmpty()
  @IsUUID()
  venueId: string;

  @ApiProperty({ description: 'Start date (ISO8601)' })
  @IsNotEmpty()
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: 'End date (ISO8601)' })
  @IsNotEmpty()
  @IsDateString()
  endDate: string;

  @ApiPropertyOptional({ description: 'Event image URL' })
  @IsOptional()
  @IsUrl()
  imageUrl?: string;
}
