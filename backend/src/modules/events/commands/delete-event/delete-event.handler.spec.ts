import { Test, TestingModule } from '@nestjs/testing';
import { DeleteEventHandler } from './delete-event.handler';
import { PrismaService } from '../../../../prisma/prisma.service';
import { RedisService } from '../../../redis/redis.service';
import { createPrismaMock, MockPrismaService } from '../../../../../test/utils/prisma.mock';
import { createRedisMock } from '../../../../../test/utils/redis.mock';
import { DeleteEventCommand } from './delete-event.command';
import { NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { Role } from '@prisma/client';

describe('DeleteEventHandler', () => {
  let handler: DeleteEventHandler;
  let prisma: MockPrismaService;
  let redis: ReturnType<typeof createRedisMock>;

  beforeEach(async () => {
    prisma = createPrismaMock();
    redis = createRedisMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteEventHandler,
        { provide: PrismaService, useValue: prisma },
        { provide: RedisService, useValue: redis },
      ],
    }).compile();

    handler = module.get<DeleteEventHandler>(DeleteEventHandler);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const validEvent = {
    id: 'event-1',
    organizerId: 'user-1',
    isDeleted: false,
  };

  it('should successfully soft delete event', async () => {
    const command = new DeleteEventCommand('event-1', 'user-1', Role.ORGANIZER);
    prisma.event.findUnique.mockResolvedValue(validEvent);
    prisma.order.count.mockResolvedValue(0); // No active orders
    prisma.event.update.mockResolvedValue({ ...validEvent, isDeleted: true });

    await handler.execute(command);

    expect(prisma.event.update).toHaveBeenCalledWith({
      where: { id: 'event-1' },
      data: { isDeleted: true },
    });
    expect(redis.del).toHaveBeenCalledWith('event:detail:event-1');
    expect(redis.delByPattern).toHaveBeenCalledWith('event:list:*');
  });

  it('should fail if event not found', async () => {
    const command = new DeleteEventCommand('event-1', 'user-1', Role.ORGANIZER);
    prisma.event.findUnique.mockResolvedValue(null);

    await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
  });

  it('should fail if not owner', async () => {
    const command = new DeleteEventCommand('event-1', 'other-user', Role.ORGANIZER);
    prisma.event.findUnique.mockResolvedValue(validEvent);

    await expect(handler.execute(command)).rejects.toThrow(ForbiddenException);
  });

  it('should fail if there are active orders', async () => {
    const command = new DeleteEventCommand('event-1', 'user-1', Role.ORGANIZER);
    prisma.event.findUnique.mockResolvedValue(validEvent);
    prisma.order.count.mockResolvedValue(5); // 5 active orders

    await expect(handler.execute(command)).rejects.toThrow(BadRequestException);
    expect(prisma.event.update).not.toHaveBeenCalled();
  });
});
