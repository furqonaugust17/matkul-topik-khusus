import { IsNotEmpty, IsString, MaxLength, IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateVenueDto {
  @ApiProperty({ description: 'Venue name', maxLength: 200 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(200)
  name: string;

  @ApiProperty({ description: 'Venue address', maxLength: 500 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(500)
  address: string;

  @ApiProperty({ description: 'Venue capacity', minimum: 1 })
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  capacity: number;
}
