import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { RefreshTokenCommand } from './refresh-token.command';
import { PrismaService } from '../../../prisma/prisma.service';
import { TokenService } from '../services/token.service';
import { RedisService } from '../../redis/redis.service';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

export interface RefreshTokenResult {
  accessToken: string;
  refreshToken: string;
}

@CommandHandler(RefreshTokenCommand)
export class RefreshTokenCommandHandler implements ICommandHandler<RefreshTokenCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenService: TokenService,
    private readonly redisService: RedisService,
  ) {}

  async execute(command: RefreshTokenCommand): Promise<RefreshTokenResult> {
    const { dto, user: tokenPayload } = command;

    // 1. Validasi refresh token signature & expiry dilakukan oleh JwtRefreshStrategy.
    // Kita mendapatkan tokenPayload dari req.user.
    const userId = tokenPayload.sub;
    const jti = tokenPayload.jti;

    if (!jti) {
      throw new UnauthorizedException('Token invalid');
    }

    // 2. Cek apakah token masih valid (belum di-blacklist/rotasi)
    const storedHash = await this.redisService.validateRefreshToken(
      userId,
      jti,
    );

    if (!storedHash) {
      // Jika token tidak ada di Redis, kemungkinan besar ini replay attack / rotasi sudah terjadi.
      // Opsional: Invalidate ALL tokens (security measure)
      await this.redisService.invalidateAllRefreshTokens(userId);
      throw new UnauthorizedException(
        'Refresh token invalid atau sudah digunakan',
      );
    }

    // Verify token hash
    const isValid = await bcrypt.compare(dto.refreshToken, storedHash);
    if (!isValid) {
      await this.redisService.invalidateAllRefreshTokens(userId);
      throw new UnauthorizedException('Refresh token tidak cocok');
    }

    // 3. Invalidate refresh token lama (rotation)
    await this.redisService.invalidateRefreshToken(userId, jti);

    // Ambil data user dari DB
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('User tidak ditemukan');
    }

    // 4 & 5. Generate access token & refresh token baru
    const accessToken = this.tokenService.generateAccessToken(user);
    const { token: newRefreshToken, jti: newJti } =
      this.tokenService.generateRefreshToken(user);

    // 6. Simpan refresh token baru
    const newRefreshTokenHash = await bcrypt.hash(newRefreshToken, 10);
    const ttlInMs = 7 * 24 * 60 * 60 * 1000;
    await this.redisService.storeRefreshToken(
      user.id,
      newJti,
      newRefreshTokenHash,
      ttlInMs,
    );

    // 7. Return tokens
    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  }
}
