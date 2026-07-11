import { Test, TestingModule } from '@nestjs/testing';
import { ResetPasswordCommandHandler } from './reset-password.handler';
import { PrismaService } from '../../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { createPrismaMock, MockPrismaService } from '../../../../test/utils/prisma.mock';
import { createRedisMock } from '../../../../test/utils/redis.mock';
import { ResetPasswordCommand } from './reset-password.command';
import { BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('ResetPasswordCommandHandler', () => {
  let handler: ResetPasswordCommandHandler;
  let prisma: MockPrismaService;
  let redis: ReturnType<typeof createRedisMock>;

  beforeEach(async () => {
    prisma = createPrismaMock();
    redis = createRedisMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResetPasswordCommandHandler,
        { provide: PrismaService, useValue: prisma },
        { provide: RedisService, useValue: redis },
      ],
    }).compile();

    handler = module.get<ResetPasswordCommandHandler>(ResetPasswordCommandHandler);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should successfully reset password with valid token', async () => {
    const command = new ResetPasswordCommand({ token: 'valid-token', newPassword: 'new-password', confirmPassword: 'new-password' });

    prisma.user.findFirst.mockResolvedValue({
      id: 'user-1',
      resetPasswordToken: 'valid-token',
      resetPasswordExpiry: new Date(Date.now() + 3600000), // 1 hour in future
    });
    (bcrypt.hash as jest.Mock).mockResolvedValue('new-hashed-password');

    await handler.execute(command);

    expect(prisma.user.findFirst).toHaveBeenCalledWith({ where: { resetPasswordToken: 'valid-token' } });
    expect(bcrypt.hash).toHaveBeenCalledWith('new-password', 10);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: {
        passwordHash: 'new-hashed-password',
        resetPasswordToken: null,
        resetPasswordExpiry: null,
      },
    });
    expect(redis.invalidateAllRefreshTokens).toHaveBeenCalledWith('user-1');
  });

  it('should fail if token is not found', async () => {
    const command = new ResetPasswordCommand({ token: 'invalid-token', newPassword: 'new-password', confirmPassword: 'new-password' });
    prisma.user.findFirst.mockResolvedValue(null);

    await expect(handler.execute(command)).rejects.toThrow(BadRequestException);
  });

  it('should fail if token is expired', async () => {
    const command = new ResetPasswordCommand({ token: 'expired-token', newPassword: 'new-password', confirmPassword: 'new-password' });
    prisma.user.findFirst.mockResolvedValue({
      id: 'user-1',
      resetPasswordToken: 'expired-token',
      resetPasswordExpiry: new Date(Date.now() - 3600000), // 1 hour in past
    });

    await expect(handler.execute(command)).rejects.toThrow(BadRequestException);
  });
});
