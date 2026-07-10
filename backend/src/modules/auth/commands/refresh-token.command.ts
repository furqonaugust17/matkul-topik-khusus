import { RefreshTokenDto } from '../dto/refresh-token.dto';

export class RefreshTokenCommand {
  constructor(
    public readonly dto: RefreshTokenDto,
    public readonly user: any, // User payload from JwtRefreshStrategy
  ) {}
}
