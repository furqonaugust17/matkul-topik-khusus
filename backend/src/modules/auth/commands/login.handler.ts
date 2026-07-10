import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { LoginCommand } from './login.command';
import { PrismaService } from '../../../prisma/prisma.service';
import { UnauthorizedException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { TokenService } from '../services/token.service';
import { RedisService } from '../../redis/redis.service';

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

@CommandHandler(LoginCommand)
export class LoginCommandHandler implements ICommandHandler<LoginCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenService: TokenService,
    private readonly redisService: RedisService,
  ) {}

  async execute(command: LoginCommand): Promise<LoginResult> {
    const { email, password } = command.dto;

    // 1. Cari user berdasarkan email
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    // 2 & 3. Compare password hash
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email atau password salah');
    }

    // 4. Cek isEmailVerified
    if (!user.isEmailVerified) {
      throw new BadRequestException('Email belum diverifikasi');
    }

    // 5 & 6. Generate tokens
    const accessToken = this.tokenService.generateAccessToken(user);
    const { token: refreshToken, jti } =
      this.tokenService.generateRefreshToken(user);

    // 7. Simpan refresh token hash ke Redis
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    const ttlInMs = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

    await this.redisService.storeRefreshToken(
      user.id,
      jti,
      refreshTokenHash,
      ttlInMs,
    );

    // 8. Return result
    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }
}
