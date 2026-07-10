import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyEmailDto {
  @ApiProperty({ example: 'abc123xyz' })
  @IsNotEmpty({ message: 'Token verifikasi tidak boleh kosong' })
  @IsString({ message: 'Token verifikasi harus berupa string' })
  token: string;
}
