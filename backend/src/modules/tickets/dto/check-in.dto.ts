import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CheckInDto {
  @ApiProperty({ description: 'The signed QR token string from the ticket' })
  @IsNotEmpty()
  @IsString()
  qrToken: string;
}
