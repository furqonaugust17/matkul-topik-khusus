import { Test, TestingModule } from '@nestjs/testing';
import { PublishEventHandler } from './publish-event.handler';
import { PrismaService } from '../../../../prisma/prisma.service';
import { RedisService } from '../../../redis/redis.service';
import { createPrismaMock, MockPrismaService } from '../../../../../test/utils/prisma.mock';
import { createRedisMock } from '../../../../../test/utils/redis.mock';
import { PublishEventCommand } from './publish-event.command';
import { NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { EventStatus, Role } from '@prisma/client';

describe('PublishEventHandler', () => {
  let handler: PublishEventHandler;
  let prisma: MockPrismaService;
  let redis: ReturnType<typeof createRedisMock>;

  beforeEach(async () => {
    prisma = createPrismaMock();
    redis = createRedisMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublishEventHandler,
        { provide: PrismaService, useValue: prisma },
        { provide: RedisService, useValue: redis },
      ],
    }).compile();

    handler = module.get<PublishEventHandler>(PublishEventHandler);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const validEvent = {
    id: 'event-1',
    organizerId: 'user-1',
    status: EventStatus.DRAFT,
    startDate: new Date(Date.now() + 86400000), // Tomorrow
    _count: { ticketTypes: 1 },
  };

  it('should successfully publish from DRAFT', async () => {
    const command = new PublishEventCommand('event-1', 'user-1', Role.ORGANIZER);
    prisma.event.findUnique.mockResolvedValue(validEvent);
    prisma.event.update.mockResolvedValue({ ...validEvent, status: EventStatus.PUBLISHED });

    await handler.execute(command);

    expect(prisma.event.update).toHaveBeenCalledWith({
      where: { id: 'event-1' },
      data: { status: EventStatus.PUBLISHED },
    });
    expect(redis.del).toHaveBeenCalledWith('event:detail:event-1');
    expect(redis.delByPattern).toHaveBeenCalledWith('event:list:*');
  });

  it('should fail if status is not DRAFT', async () => {
    const command = new PublishEventCommand('event-1', 'user-1', Role.ORGANIZER);
    prisma.event.findUnique.mockResolvedValue({ ...validEvent, status: EventStatus.PUBLISHED });

    await expect(handler.execute(command)).rejects.toThrow(BadRequestException);
    expect(prisma.event.update).not.toHaveBeenCalled();
  });

  it('should fail if there is no ticket type', async () => {
    const command = new PublishEventCommand('event-1', 'user-1', Role.ORGANIZER);
    prisma.event.findUnique.mockResolvedValue({ ...validEvent, _count: { ticketTypes: 0 } });

    await expect(handler.execute(command)).rejects.toThrow(BadRequestException);
    expect(prisma.event.update).not.toHaveBeenCalled();
  });

  it('should fail if not owner', async () => {
    const command = new PublishEventCommand('event-1', 'other-user', Role.ORGANIZER);
    prisma.event.findUnique.mockResolvedValue(validEvent);

    await expect(handler.execute(command)).rejects.toThrow(ForbiddenException);
    expect(prisma.event.update).not.toHaveBeenCalled();
  });
});
