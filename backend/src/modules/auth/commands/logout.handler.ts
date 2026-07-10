import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { LogoutCommand } from './logout.command';
import { RedisService } from '../../redis/redis.service';
import { TokenService } from '../services/token.service';

@CommandHandler(LogoutCommand)
export class LogoutCommandHandler implements ICommandHandler<LogoutCommand> {
  constructor(
    private readonly redisService: RedisService,
    private readonly tokenService: TokenService,
  ) {}

  async execute(command: LogoutCommand): Promise<void> {
    const { dto, userId } = command;
    
    try {
      // Dekode token untuk mendapatkan JTI tanpa perlu me-verify signature
      // (karena jika expired tidak apa-apa, tujuannya hanya untuk dihapus dari Redis)
      const decoded = this.tokenService['jwtService'].decode(dto.refreshToken) as any;
      if (decoded && decoded.jti) {
        await this.redisService.invalidateRefreshToken(userId, decoded.jti);
      }
    } catch (e) {
      // Jika token invalid/gagal decode, abaikan saja karena tujuan logout adalah membuang sesi
    }
  }
}
