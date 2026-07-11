import { Test, TestingModule } from '@nestjs/testing';
import { RegisterCommandHandler } from './register.handler';
import { PrismaService } from '../../../prisma/prisma.service';
import { RabbitMQProducerService } from '../../rabbitmq/rabbitmq-producer.service';
import { createPrismaMock, MockPrismaService } from '../../../../test/utils/prisma.mock';
import { createRabbitMQMock } from '../../../../test/utils/rabbitmq.mock';
import { RegisterCommand } from './register.command';
import { ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('RegisterCommandHandler', () => {
  let handler: RegisterCommandHandler;
  let prisma: MockPrismaService;
  let rabbitmq: ReturnType<typeof createRabbitMQMock>;

  beforeEach(async () => {
    prisma = createPrismaMock();
    rabbitmq = createRabbitMQMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RegisterCommandHandler,
        { provide: PrismaService, useValue: prisma },
        { provide: RabbitMQProducerService, useValue: rabbitmq },
      ],
    }).compile();

    handler = module.get<RegisterCommandHandler>(RegisterCommandHandler);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should successfully register with valid data', async () => {
    const command = new RegisterCommand({
      email: 'test@example.com',
      password: 'password123',
      name: 'Test User',
    });

    prisma.user.findUnique.mockResolvedValue(null);
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');
    
    prisma.user.create.mockResolvedValue({
      id: 'user-id',
      email: 'test@example.com',
      name: 'Test User',
      emailVerificationToken: 'token',
    });

    await handler.execute(command);

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'test@example.com' },
    });
    expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
    expect(prisma.user.create).toHaveBeenCalled();
    const createArgs = prisma.user.create.mock.calls[0][0].data;
    expect(createArgs.email).toBe('test@example.com');
    expect(createArgs.passwordHash).toBe('hashed_password');
    expect(createArgs.emailVerificationToken).toBeDefined();

    expect(rabbitmq.publishSendEmail).toHaveBeenCalled();
  });

  it('should fail if email is already registered (ConflictException)', async () => {
    const command = new RegisterCommand({
      email: 'test@example.com',
      password: 'password123',
      name: 'Test User',
    });

    prisma.user.findUnique.mockResolvedValue({ id: 'existing' });

    await expect(handler.execute(command)).rejects.toThrow(ConflictException);
    expect(prisma.user.create).not.toHaveBeenCalled();
    expect(rabbitmq.publishSendEmail).not.toHaveBeenCalled();
  });
});
