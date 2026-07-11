import { Test, TestingModule } from '@nestjs/testing';
import { CancelOrderHandler } from './cancel-order.handler';
import { PrismaService } from '../../../../prisma/prisma.service';
import { createPrismaMock, MockPrismaService } from '../../../../../test/utils/prisma.mock';
import { CancelOrderCommand } from './cancel-order.command';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { OrderStatus, PaymentStatus, Role } from '@prisma/client';

describe('CancelOrderHandler', () => {
  let handler: CancelOrderHandler;
  let prisma: MockPrismaService;

  beforeEach(async () => {
    prisma = createPrismaMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CancelOrderHandler,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    handler = module.get<CancelOrderHandler>(CancelOrderHandler);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const validOrder = {
    id: 'order-1',
    userId: 'user-1',
    status: OrderStatus.PENDING,
    orderItems: [{ ticketTypeId: 'ticket-1', qty: 2 }],
  };

  const command = new CancelOrderCommand('order-1', 'user-1', Role.CUSTOMER);

  it('should successfully cancel order and revert stock', async () => {
    prisma.order.findUnique.mockResolvedValue(validOrder);
    
    const cancelledOrderResult = { ...validOrder, status: OrderStatus.CANCELLED };
    prisma.order.update.mockResolvedValue(cancelledOrderResult);
    prisma.payment.findUnique.mockResolvedValue({ id: 'payment-1', orderId: 'order-1' });

    const result = await handler.execute(command);

    expect(prisma.order.findUnique).toHaveBeenCalledWith({ where: { id: 'order-1' }, include: { orderItems: true } });
    
    // Check if order status updated
    expect(prisma.order.update).toHaveBeenCalledWith({
      where: { id: 'order-1' },
      data: { status: OrderStatus.CANCELLED },
      include: {
        orderItems: { include: { ticketType: true } },
        payment: true,
      },
    });

    // Check if stock is incremented
    expect(prisma.ticketType.update).toHaveBeenCalledWith({
      where: { id: 'ticket-1' },
      data: {
        stockAvailable: { increment: 2 },
        version: { increment: 1 },
      },
    });

    // Check if payment updated
    expect(prisma.payment.update).toHaveBeenCalledWith({
      where: { orderId: 'order-1' },
      data: { status: PaymentStatus.FAILED },
    });

    expect(result).toBeDefined();
  });

  it('should fail if order is not found', async () => {
    prisma.order.findUnique.mockResolvedValue(null);

    await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
    expect(prisma.order.update).not.toHaveBeenCalled();
  });

  it('should fail if user is not the owner (and role is CUSTOMER)', async () => {
    prisma.order.findUnique.mockResolvedValue(validOrder);
    
    const wrongUserCommand = new CancelOrderCommand('order-1', 'other-user', Role.CUSTOMER);

    await expect(handler.execute(wrongUserCommand)).rejects.toThrow(ForbiddenException);
    expect(prisma.order.update).not.toHaveBeenCalled();
  });

  it('should fail if order is not PENDING', async () => {
    prisma.order.findUnique.mockResolvedValue({ ...validOrder, status: OrderStatus.PAID });

    await expect(handler.execute(command)).rejects.toThrow(BadRequestException);
    expect(prisma.order.update).not.toHaveBeenCalled();
  });
});
