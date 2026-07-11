import { Test, TestingModule } from '@nestjs/testing';
import { CreateOrderHandler } from './create-order.handler';
import { PrismaService } from '../../../../prisma/prisma.service';
import { createPrismaMock, MockPrismaService } from '../../../../../test/utils/prisma.mock';
import { CreateOrderCommand } from './create-order.command';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { EventStatus, OrderStatus } from '@prisma/client';

describe('CreateOrderHandler', () => {
  let handler: CreateOrderHandler;
  let prisma: MockPrismaService;

  beforeEach(async () => {
    prisma = createPrismaMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateOrderHandler,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    handler = module.get<CreateOrderHandler>(CreateOrderHandler);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const validUser = { id: 'user-1', isEmailVerified: true };
  const validEvent = { id: 'event-1', status: EventStatus.PUBLISHED, startDate: new Date(Date.now() + 86400000) };
  const validTicketType = { id: 'ticket-1', eventId: 'event-1', stockAvailable: 10, version: 1, price: 100, event: validEvent, name: 'Regular' };
  
  const validCommand = new CreateOrderCommand(
    { items: [{ ticketTypeId: 'ticket-1', qty: 2 }] },
    'user-1'
  );

  it('should successfully create order and reserve stock', async () => {
    prisma.user.findUnique.mockResolvedValue(validUser);
    prisma.ticketType.findMany.mockResolvedValue([validTicketType]);
    prisma.order.findFirst.mockResolvedValue(null); // No pending order
    prisma.ticketType.findUnique.mockResolvedValue(validTicketType);
    prisma.ticketType.updateMany.mockResolvedValue({ count: 1 }); // Optimistic lock success
    
    prisma.order.create.mockResolvedValue({ id: 'order-1' });

    const result = await handler.execute(validCommand);

    expect(prisma.ticketType.updateMany).toHaveBeenCalledWith({
      where: { id: 'ticket-1', version: 1, stockAvailable: { gte: 2 } },
      data: { stockAvailable: { decrement: 2 }, version: { increment: 1 } },
    });
    
    expect(prisma.order.create).toHaveBeenCalled();
    const createArgs = prisma.order.create.mock.calls[0][0];
    expect(createArgs.data.userId).toBe('user-1');
    expect(createArgs.data.totalAmount).toBe(200); // 2 * 100
    expect(createArgs.data.expiresAt.getTime()).toBeGreaterThan(Date.now());
    expect(createArgs.data.payment.create).toBeDefined();
    
    expect(result).toBeDefined();
  });

  it('should fail if user email is not verified', async () => {
    prisma.user.findUnique.mockResolvedValue({ ...validUser, isEmailVerified: false });
    
    await expect(handler.execute(validCommand)).rejects.toThrow(ForbiddenException);
    expect(prisma.order.create).not.toHaveBeenCalled();
  });

  it('should fail if event is not PUBLISHED', async () => {
    prisma.user.findUnique.mockResolvedValue(validUser);
    prisma.ticketType.findMany.mockResolvedValue([{ ...validTicketType, event: { ...validEvent, status: EventStatus.DRAFT } }]);
    
    await expect(handler.execute(validCommand)).rejects.toThrow(BadRequestException);
    expect(prisma.order.create).not.toHaveBeenCalled();
  });

  it('should fail if stock is insufficient', async () => {
    prisma.user.findUnique.mockResolvedValue(validUser);
    prisma.ticketType.findMany.mockResolvedValue([validTicketType]);
    prisma.order.findFirst.mockResolvedValue(null);
    prisma.ticketType.findUnique.mockResolvedValue({ ...validTicketType, stockAvailable: 1 }); // only 1 left, asking for 2
    
    await expect(handler.execute(validCommand)).rejects.toThrow(BadRequestException);
    expect(prisma.ticketType.updateMany).not.toHaveBeenCalled();
    expect(prisma.order.create).not.toHaveBeenCalled();
  });
});
