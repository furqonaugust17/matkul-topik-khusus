import {
  Controller,
  Post,
  Patch,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';

import { RegisterDto } from './dto/register.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { LogoutDto } from './dto/logout.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { RegisterCommand } from './commands/register.command';
import { VerifyEmailCommand } from './commands/verify-email.command';
import { ResendVerificationCommand } from './commands/resend-verification.command';
import { LoginCommand } from './commands/login.command';
import { LoginResult } from './commands/login.handler';
import { RefreshTokenCommand } from './commands/refresh-token.command';
import { RefreshTokenResult } from './commands/refresh-token.handler';
import { LogoutCommand } from './commands/logout.command';
import { ForgotPasswordCommand } from './commands/forgot-password.command';
import { ResetPasswordCommand } from './commands/reset-password.command';
import { ChangePasswordCommand } from './commands/change-password.command';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import type { Request } from 'express';
import { Req } from '@nestjs/common';

@ApiTags('Auth')
@Controller('api/v1/auth')
// @UseGuards(ThrottlerGuard)
@Throttle({ default: { limit: process.env.NODE_ENV === 'test' ? 1000 : 10, ttl: 60000 } })
export class AuthController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ auth: { limit: process.env.NODE_ENV === 'test' ? 1000 : 5, ttl: 900000 } })
  @ApiOperation({ summary: 'Registrasi user baru' })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({
    status: 201,
    description: 'Registrasi berhasil, email verifikasi dikirim.',
  })
  @ApiResponse({ status: 400, description: 'Validasi input gagal.' })
  @ApiResponse({ status: 409, description: 'Email sudah terdaftar.' })
  async register(
    @Body() registerDto: RegisterDto,
  ): Promise<{ message: string }> {
    await this.commandBus.execute(new RegisterCommand(registerDto));
    return {
      message: 'Registrasi berhasil. Silakan cek email Anda untuk verifikasi.',
    };
  }

  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verifikasi email pengguna' })
  @ApiBody({ type: VerifyEmailDto })
  @ApiResponse({ status: 200, description: 'Email berhasil diverifikasi.' })
  @ApiResponse({ status: 400, description: 'Token tidak valid.' })
  async verifyEmail(
    @Body() verifyEmailDto: VerifyEmailDto,
  ): Promise<{ message: string }> {
    await this.commandBus.execute(new VerifyEmailCommand(verifyEmailDto));
    return { message: 'Email berhasil diverifikasi.' };
  }

  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: process.env.NODE_ENV === 'test' ? 1000 : 3, ttl: 900000 } }) // 3 requests per 15 minutes
  @ApiOperation({ summary: 'Kirim ulang email verifikasi' })
  @ApiBody({ type: ResendVerificationDto })
  @ApiResponse({
    status: 200,
    description:
      'Email verifikasi dikirim ulang jika email terdaftar dan belum diverifikasi.',
  })
  @ApiResponse({ status: 400, description: 'Email sudah diverifikasi.' })
  async resendVerification(
    @Body() resendVerificationDto: ResendVerificationDto,
  ): Promise<{ message: string }> {
    await this.commandBus.execute(
      new ResendVerificationCommand(resendVerificationDto),
    );
    // Always return success to prevent email enumeration
    return {
      message:
        'Jika email Anda terdaftar, kami telah mengirimkan link verifikasi baru.',
    };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ auth: { limit: process.env.NODE_ENV === 'test' ? 1000 : 5, ttl: 900000 } })
  @ApiOperation({ summary: 'Login user' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 200, description: 'Login berhasil.' })
  @ApiResponse({ status: 400, description: 'Email belum diverifikasi.' })
  @ApiResponse({ status: 401, description: 'Email atau password salah.' })
  async login(@Body() loginDto: LoginDto): Promise<LoginResult> {
    return this.commandBus.execute(new LoginCommand(loginDto));
  }

  @Post('refresh')
  @UseGuards(JwtRefreshGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiBody({ type: RefreshTokenDto })
  @ApiResponse({ status: 200, description: 'Token berhasil di-refresh.' })
  @ApiResponse({ status: 401, description: 'Token tidak valid.' })
  async refresh(
    @Body() refreshTokenDto: RefreshTokenDto,
    @Req() req: any,
  ): Promise<RefreshTokenResult> {
    return this.commandBus.execute(
      new RefreshTokenCommand(refreshTokenDto, req.user),
    );
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout user' })
  @ApiBody({ type: LogoutDto })
  @ApiResponse({ status: 200, description: 'Logout berhasil.' })
  async logout(
    @Body() logoutDto: LogoutDto,
    @Req() req: any,
  ): Promise<{ message: string }> {
    await this.commandBus.execute(new LogoutCommand(logoutDto, req.user.id));
    return { message: 'Logout berhasil.' };
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: process.env.NODE_ENV === 'test' ? 1000 : 3, ttl: 900000 } }) // 3 requests per 15 minutes
  @ApiOperation({ summary: 'Kirim email reset password' })
  @ApiBody({ type: ForgotPasswordDto })
  @ApiResponse({ status: 200, description: 'Email reset password dikirim.' })
  async forgotPassword(
    @Body() forgotPasswordDto: ForgotPasswordDto,
  ): Promise<{ message: string }> {
    await this.commandBus.execute(new ForgotPasswordCommand(forgotPasswordDto));
    // Always return success
    return {
      message:
        'Jika email Anda terdaftar, instruksi reset password telah dikirim.',
    };
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password' })
  @ApiBody({ type: ResetPasswordDto })
  @ApiResponse({ status: 200, description: 'Password berhasil direset.' })
  @ApiResponse({
    status: 400,
    description: 'Token tidak valid atau kedaluwarsa.',
  })
  async resetPassword(
    @Body() resetPasswordDto: ResetPasswordDto,
  ): Promise<{ message: string }> {
    await this.commandBus.execute(new ResetPasswordCommand(resetPasswordDto));
    return { message: 'Password berhasil diubah. Silakan login kembali.' };
  }

  @Patch('change-password')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ubah password' })
  @ApiBody({ type: ChangePasswordDto })
  @ApiResponse({ status: 200, description: 'Password berhasil diubah.' })
  @ApiResponse({ status: 400, description: 'Password saat ini salah.' })
  async changePassword(
    @Body() changePasswordDto: ChangePasswordDto,
    @Req() req: any,
  ): Promise<{ message: string }> {
    await this.commandBus.execute(
      new ChangePasswordCommand(changePasswordDto, req.user.id),
    );
    return { message: 'Password berhasil diubah.' };
  }
}
