import { Test, TestingModule } from '@nestjs/testing';
import { RefreshTokenCommandHandler } from './refresh-token.handler';
import { PrismaService } from '../../../prisma/prisma.service';
import { TokenService } from '../services/token.service';
import { RedisService } from '../../redis/redis.service';
import { createPrismaMock, MockPrismaService } from '../../../../test/utils/prisma.mock';
import { createRedisMock } from '../../../../test/utils/redis.mock';
import { RefreshTokenCommand } from './refresh-token.command';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('RefreshTokenCommandHandler', () => {
  let handler: RefreshTokenCommandHandler;
  let prisma: MockPrismaService;
  let redis: ReturnType<typeof createRedisMock>;
  let tokenService: { generateAccessToken: jest.Mock; generateRefreshToken: jest.Mock };

  beforeEach(async () => {
    prisma = createPrismaMock();
    redis = createRedisMock();
    tokenService = {
      generateAccessToken: jest.fn(),
      generateRefreshToken: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RefreshTokenCommandHandler,
        { provide: PrismaService, useValue: prisma },
        { provide: TokenService, useValue: tokenService },
        { provide: RedisService, useValue: redis },
      ],
    }).compile();

    handler = module.get<RefreshTokenCommandHandler>(RefreshTokenCommandHandler);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const validUser = { id: 'user-1', email: 'test@example.com' };
  const mockTokenPayload = { sub: 'user-1', jti: 'jti-old' };
  const commandDto = { refreshToken: 'old-refresh-token' };

  it('should successfully refresh with valid token', async () => {
    const command = new RefreshTokenCommand(commandDto, mockTokenPayload);

    redis.validateRefreshToken.mockResolvedValue('stored_hash');
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    prisma.user.findUnique.mockResolvedValue(validUser);
    
    tokenService.generateAccessToken.mockReturnValue('new-access-token');
    tokenService.generateRefreshToken.mockReturnValue({ token: 'new-refresh-token', jti: 'new-jti' });
    (bcrypt.hash as jest.Mock).mockResolvedValue('new_hash');

    const result = await handler.execute(command);

    expect(redis.validateRefreshToken).toHaveBeenCalledWith('user-1', 'jti-old');
    expect(bcrypt.compare).toHaveBeenCalledWith('old-refresh-token', 'stored_hash');
    expect(redis.invalidateRefreshToken).toHaveBeenCalledWith('user-1', 'jti-old');
    expect(tokenService.generateAccessToken).toHaveBeenCalledWith(validUser);
    expect(redis.storeRefreshToken).toHaveBeenCalledWith('user-1', 'new-jti', 'new_hash', expect.any(Number));
    expect(result).toEqual({ accessToken: 'new-access-token', refreshToken: 'new-refresh-token' });
  });

  it('should fail if token jti is missing', async () => {
    const command = new RefreshTokenCommand(commandDto, { sub: 'user-1' } as any);
    await expect(handler.execute(command)).rejects.toThrow(UnauthorizedException);
  });

  it('should fail if token is not found in redis (already used/invalid)', async () => {
    const command = new RefreshTokenCommand(commandDto, mockTokenPayload);
    redis.validateRefreshToken.mockResolvedValue(null);

    await expect(handler.execute(command)).rejects.toThrow(UnauthorizedException);
    expect(redis.invalidateAllRefreshTokens).toHaveBeenCalledWith('user-1');
  });

  it('should fail if token does not match hash', async () => {
    const command = new RefreshTokenCommand(commandDto, mockTokenPayload);
    redis.validateRefreshToken.mockResolvedValue('stored_hash');
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    await expect(handler.execute(command)).rejects.toThrow(UnauthorizedException);
    expect(redis.invalidateAllRefreshTokens).toHaveBeenCalledWith('user-1');
  });
});
