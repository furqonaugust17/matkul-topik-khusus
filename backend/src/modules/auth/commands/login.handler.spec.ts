import { Test, TestingModule } from '@nestjs/testing';
import { LoginCommandHandler } from './login.handler';
import { PrismaService } from '../../../prisma/prisma.service';
import { TokenService } from '../services/token.service';
import { RedisService } from '../../redis/redis.service';
import { createPrismaMock, MockPrismaService } from '../../../../test/utils/prisma.mock';
import { createRedisMock } from '../../../../test/utils/redis.mock';
import { LoginCommand } from './login.command';
import { UnauthorizedException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';

jest.mock('bcrypt');

describe('LoginCommandHandler', () => {
  let handler: LoginCommandHandler;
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
        LoginCommandHandler,
        { provide: PrismaService, useValue: prisma },
        { provide: TokenService, useValue: tokenService },
        { provide: RedisService, useValue: redis },
      ],
    }).compile();

    handler = module.get<LoginCommandHandler>(LoginCommandHandler);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const validUser = {
    id: 'user-1',
    email: 'test@example.com',
    name: 'Test User',
    passwordHash: 'hashed_password',
    role: Role.CUSTOMER,
    isEmailVerified: true,
  };

  it('should successfully login with correct credentials', async () => {
    const command = new LoginCommand({
      email: 'test@example.com',
      password: 'password123',
    });

    prisma.user.findUnique.mockResolvedValue(validUser);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_refresh_token');
    
    tokenService.generateAccessToken.mockReturnValue('access-token');
    tokenService.generateRefreshToken.mockReturnValue({ token: 'refresh-token', jti: 'jti-123' });

    const result = await handler.execute(command);

    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { email: 'test@example.com' } });
    expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashed_password');
    expect(tokenService.generateAccessToken).toHaveBeenCalledWith(validUser);
    expect(tokenService.generateRefreshToken).toHaveBeenCalledWith(validUser);
    expect(bcrypt.hash).toHaveBeenCalledWith('refresh-token', 10);
    expect(redis.storeRefreshToken).toHaveBeenCalledWith(
      'user-1',
      'jti-123',
      'hashed_refresh_token',
      7 * 24 * 60 * 60 * 1000
    );

    expect(result).toEqual({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      user: {
        id: 'user-1',
        email: 'test@example.com',
        name: 'Test User',
        role: Role.CUSTOMER,
      },
    });
  });

  it('should fail if email is not found', async () => {
    const command = new LoginCommand({
      email: 'wrong@example.com',
      password: 'password123',
    });

    prisma.user.findUnique.mockResolvedValue(null);

    await expect(handler.execute(command)).rejects.toThrow(UnauthorizedException);
    expect(bcrypt.compare).not.toHaveBeenCalled();
  });

  it('should fail if password is wrong', async () => {
    const command = new LoginCommand({
      email: 'test@example.com',
      password: 'wrongpassword',
    });

    prisma.user.findUnique.mockResolvedValue(validUser);
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    await expect(handler.execute(command)).rejects.toThrow(UnauthorizedException);
    expect(tokenService.generateAccessToken).not.toHaveBeenCalled();
  });

  it('should fail if email is not verified', async () => {
    const command = new LoginCommand({
      email: 'unverified@example.com',
      password: 'password123',
    });

    prisma.user.findUnique.mockResolvedValue({ ...validUser, isEmailVerified: false });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);

    await expect(handler.execute(command)).rejects.toThrow(BadRequestException);
    expect(tokenService.generateAccessToken).not.toHaveBeenCalled();
  });
});
