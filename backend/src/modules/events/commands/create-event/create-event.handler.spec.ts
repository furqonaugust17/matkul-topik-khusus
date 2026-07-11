import { Test, TestingModule } from '@nestjs/testing';
import { CreateEventHandler } from './create-event.handler';
import { PrismaService } from '../../../../prisma/prisma.service';
import { createPrismaMock, MockPrismaService } from '../../../../../test/utils/prisma.mock';
import { CreateEventCommand } from './create-event.command';
import { NotFoundException } from '@nestjs/common';
import { EventStatus } from '@prisma/client';

describe('CreateEventHandler', () => {
  let handler: CreateEventHandler;
  let prisma: MockPrismaService;

  beforeEach(async () => {
    prisma = createPrismaMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateEventHandler,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    handler = module.get<CreateEventHandler>(CreateEventHandler);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const validDto = {
    title: 'Test Event',
    description: 'Test Description',
    categoryId: 'cat-1',
    venueId: 'venue-1',
    startDate: '2026-10-10T10:00:00.000Z',
    endDate: '2026-10-11T10:00:00.000Z',
  };
  const userId = 'user-1';

  it('should successfully create event with valid data', async () => {
    const command = new CreateEventCommand(validDto, userId);

    prisma.category.findUnique.mockResolvedValue({ id: 'cat-1' });
    prisma.venue.findUnique.mockResolvedValue({ id: 'venue-1' });
    prisma.event.create.mockResolvedValue({ id: 'event-1' });

    await handler.execute(command);

    expect(prisma.category.findUnique).toHaveBeenCalledWith({ where: { id: 'cat-1' } });
    expect(prisma.venue.findUnique).toHaveBeenCalledWith({ where: { id: 'venue-1' } });
    expect(prisma.event.create).toHaveBeenCalledWith({
      data: {
        title: validDto.title,
        description: validDto.description,
        categoryId: validDto.categoryId,
        venueId: validDto.venueId,
        startDate: new Date(validDto.startDate),
        endDate: new Date(validDto.endDate),
        imageUrl: undefined,
        organizerId: userId,
        status: EventStatus.DRAFT,
        isDeleted: false,
      },
      include: {
        category: true,
        venue: true,
      },
    });
  });

  it('should fail if category is not found', async () => {
    const command = new CreateEventCommand(validDto, userId);
    prisma.category.findUnique.mockResolvedValue(null);

    await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
    expect(prisma.event.create).not.toHaveBeenCalled();
  });

  it('should fail if venue is not found', async () => {
    const command = new CreateEventCommand(validDto, userId);
    prisma.category.findUnique.mockResolvedValue({ id: 'cat-1' });
    prisma.venue.findUnique.mockResolvedValue(null);

    await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
    expect(prisma.event.create).not.toHaveBeenCalled();
  });
});
