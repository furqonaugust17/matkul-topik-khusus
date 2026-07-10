import { IsNotEmpty, MinLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Match } from '../../../common/decorators/match.decorator';

export class ChangePasswordDto {
  @ApiProperty({ example: 'OldPassword123' })
  @IsNotEmpty({ message: 'Password saat ini tidak boleh kosong' })
  currentPassword: string;

  @ApiProperty({ example: 'NewPassword123' })
  @IsNotEmpty({ message: 'Password baru tidak boleh kosong' })
  @MinLength(8, { message: 'Password minimal 8 karakter' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/, {
    message: 'Password harus mengandung minimal satu huruf dan satu angka',
  })
  newPassword: string;

  @ApiProperty({ example: 'NewPassword123' })
  @IsNotEmpty({ message: 'Konfirmasi password tidak boleh kosong' })
  @Match('newPassword', {
    message: 'Konfirmasi password tidak cocok dengan password baru',
  })
  confirmPassword: string;
}
