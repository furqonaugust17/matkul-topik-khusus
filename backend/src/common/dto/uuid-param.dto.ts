import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UUIDParamDto {
  @ApiProperty({ description: 'The unique UUID of the resource' })
  @IsUUID('4')
  id: string;
}
