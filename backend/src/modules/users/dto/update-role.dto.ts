import { IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class UpdateRoleDto {
  @ApiProperty({ enum: Role, example: Role.ORGANIZER })
  @IsNotEmpty({ message: 'Role tidak boleh kosong' })
  @IsEnum(Role, { message: 'Role tidak valid' })
  role: Role;
}
