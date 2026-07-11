import { Test, TestingModule } from '@nestjs/testing';
import { SimulatePaymentHandler } from './simulate-payment.handler';
import { PrismaService } from '../../../../prisma/prisma.service';
import { EventBus } from '@nestjs/cqrs';
import { createPrismaMock, MockPrismaService } from '../../../../../test/utils/prisma.mock';
import { SimulatePaymentCommand } from './simulate-payment.command';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import { PaymentSimulationStatus } from '../../dto/simulate-payment.dto';
import { PaymentCompletedEvent } from '../../events/payment-completed.event';
import { OrderCancelledEvent } from '../../events/order-cancelled.event';

describe('SimulatePaymentHandler', () => {
  let handler: SimulatePaymentHandler;
  let prisma: MockPrismaService;
  let eventBus: { publish: jest.Mock };

  beforeEach(async () => {
    prisma = createPrismaMock();
    eventBus = { publish: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SimulatePaymentHandler,
        { provide: PrismaService, useValue: prisma },
        { provide: EventBus, useValue: eventBus },
      ],
    }).compile();

    handler = module.get<SimulatePaymentHandler>(SimulatePaymentHandler);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const validOrder = {
    id: 'order-1',
    userId: 'user-1',
    status: OrderStatus.PENDING,
    expiresAt: new Date(Date.now() + 3600000), // 1 hour future
    payment: { id: 'payment-1', status: PaymentStatus.PENDING },
    orderItems: [{ ticketTypeId: 'ticket-1', qty: 2 }],
  };

  const commandSuccess = new SimulatePaymentCommand('order-1', 'user-1', { status: PaymentSimulationStatus.SUCCESS });
  const commandFailed = new SimulatePaymentCommand('order-1', 'user-1', { status: PaymentSimulationStatus.FAILED });

  it('should successfully simulate successful payment', async () => {
    prisma.order.findUnique.mockResolvedValue(validOrder);
    prisma.payment.update.mockResolvedValue({ id: 'payment-1', status: PaymentStatus.SUCCESS });
    prisma.order.update.mockResolvedValue({ id: 'order-1', status: OrderStatus.PAID });

    const result = await handler.execute(commandSuccess);

    expect(prisma.payment.update).toHaveBeenCalledWith({
      where: { id: 'payment-1' },
      data: expect.objectContaining({ status: PaymentStatus.SUCCESS }),
    });
    expect(prisma.order.update).toHaveBeenCalledWith({
      where: { id: 'order-1' },
      data: { status: OrderStatus.PAID },
    });
    expect(eventBus.publish).toHaveBeenCalledWith(expect.any(PaymentCompletedEvent));
    expect(result.message).toContain('SUCCESS');
  });

  it('should successfully simulate failed payment and return stock', async () => {
    prisma.order.findUnique.mockResolvedValue(validOrder);
    prisma.payment.update.mockResolvedValue({ id: 'payment-1', status: PaymentStatus.FAILED });
    prisma.order.update.mockResolvedValue({ id: 'order-1', status: OrderStatus.CANCELLED });
    prisma.ticketType.update.mockResolvedValue({ id: 'ticket-1' });

    const result = await handler.execute(commandFailed);

    expect(prisma.payment.update).toHaveBeenCalledWith({
      where: { id: 'payment-1' },
      data: expect.objectContaining({ status: PaymentStatus.FAILED }),
    });
    expect(prisma.order.update).toHaveBeenCalledWith({
      where: { id: 'order-1' },
      data: { status: OrderStatus.CANCELLED },
    });
    expect(prisma.ticketType.update).toHaveBeenCalledWith({
      where: { id: 'ticket-1' },
      data: { stockAvailable: { increment: 2 }, version: { increment: 1 } },
    });
    expect(eventBus.publish).toHaveBeenCalledWith(expect.any(OrderCancelledEvent));
    expect(result.message).toContain('FAILED');
  });

  it('should return cached result if idempotent (already paid)', async () => {
    prisma.order.findUnique.mockResolvedValue({
      ...validOrder,
      payment: { id: 'payment-1', status: PaymentStatus.SUCCESS },
    });

    const result = await handler.execute(commandSuccess);

    expect(result.message).toBe('Pembayaran sudah diproses sebelumnya');
    expect(prisma.payment.update).not.toHaveBeenCalled();
    expect(eventBus.publish).not.toHaveBeenCalled();
  });

  it('should fail if order is expired', async () => {
    prisma.order.findUnique.mockResolvedValue({
      ...validOrder,
      expiresAt: new Date(Date.now() - 3600000), // 1 hour past
    });

    await expect(handler.execute(commandSuccess)).rejects.toThrow(BadRequestException);
    expect(prisma.payment.update).not.toHaveBeenCalled();
  });

  it('should fail if not owner', async () => {
    prisma.order.findUnique.mockResolvedValue(validOrder);
    
    const commandWrongUser = new SimulatePaymentCommand('order-1', 'wrong-user', { status: PaymentSimulationStatus.SUCCESS });

    await expect(handler.execute(commandWrongUser)).rejects.toThrow(ForbiddenException);
    expect(prisma.payment.update).not.toHaveBeenCalled();
  });
});
