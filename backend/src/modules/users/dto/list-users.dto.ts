import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class ListUsersDto {
  @ApiPropertyOptional({ description: 'Halaman saat ini', example: 1 })
  @IsOptional()
  page?: string;

  @ApiPropertyOptional({ description: 'Jumlah data per halaman', example: 10 })
  @IsOptional()
  limit?: string;

  @ApiPropertyOptional({ enum: Role, description: 'Filter berdasarkan role' })
  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @ApiPropertyOptional({ description: 'Cari berdasarkan nama atau email' })
  @IsOptional()
  @IsString()
  search?: string;
}
