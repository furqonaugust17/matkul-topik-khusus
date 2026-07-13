import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateOrderCommand } from './create-order.command';
import { PrismaService } from '../../../../prisma/prisma.service';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { EventStatus, OrderStatus, PaymentStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { withRetry } from '../../../tickets/utils/optimistic-locking.util';
import { RabbitMQProducerService } from '../../../rabbitmq/rabbitmq-producer.service';

@CommandHandler(CreateOrderCommand)
export class CreateOrderHandler implements ICommandHandler<CreateOrderCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly rabbitmqProducer: RabbitMQProducerService,
  ) {}

  async execute(command: CreateOrderCommand) {
    const { dto, userId } = command;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isEmailVerified) {
      throw new ForbiddenException(
        'Email harus diverifikasi sebelum melakukan checkout',
      );
    }

    const ticketTypeIds = dto.items.map((i) => i.ticketTypeId);

    // Check for duplicate ticketTypeIds in the request
    if (new Set(ticketTypeIds).size !== ticketTypeIds.length) {
      throw new BadRequestException(
        'Terdapat duplikasi tipe tiket pada pesanan yang sama',
      );
    }

    const ticketTypes = await this.prisma.ticketType.findMany({
      where: { id: { in: ticketTypeIds } },
      include: { event: true },
    });

    if (ticketTypes.length !== ticketTypeIds.length) {
      throw new NotFoundException('Satu atau lebih tipe tiket tidak ditemukan');
    }

    const eventId = ticketTypes[0].eventId;
    const isSameEvent = ticketTypes.every((t) => t.eventId === eventId);
    if (!isSameEvent) {
      throw new BadRequestException(
        'Semua tiket harus berasal dari event yang sama',
      );
    }

    const event = ticketTypes[0].event;
    if (event.status !== EventStatus.PUBLISHED) {
      throw new BadRequestException('Event belum dipublikasi');
    }

    if (new Date(event.startDate) <= new Date()) {
      throw new BadRequestException(
        'Event sudah dimulai, tidak dapat membeli tiket',
      );
    }

    // Check existing pending order for this event to prevent hoarding
    const existingPendingOrder = await this.prisma.order.findFirst({
      where: {
        userId,
        status: OrderStatus.PENDING,
        orderItems: { some: { ticketType: { eventId } } },
      },
    });

    if (existingPendingOrder) {
      throw new BadRequestException(
        'Anda memiliki pesanan yang belum diselesaikan (PENDING) untuk event ini',
      );
    }

    // Wrap the entire process in a retry loop for optimistic locking
    const order = await withRetry(async () => {
      try {
        return await this.prisma.$transaction(async (tx) => {
          let totalAmount = 0;
          const orderItemsData = [];

          // Process each ticket type
          for (const item of dto.items) {
            const ticketType = await tx.ticketType.findUnique({
              where: { id: item.ticketTypeId },
            });

            if (!ticketType) {
              throw new NotFoundException(
                `Tipe tiket ${item.ticketTypeId} tidak ditemukan`,
              );
            }

            if (ticketType.stockAvailable < item.qty) {
              throw new BadRequestException(
                `Stok tiket ${ticketType.name} tidak mencukupi (Tersisa: ${ticketType.stockAvailable})`,
              );
            }

            // Decrement stock using optimistic locking
            const updateResult = await tx.ticketType.updateMany({
              where: {
                id: item.ticketTypeId,
                version: ticketType.version,
                stockAvailable: { gte: item.qty },
              },
              data: {
                stockAvailable: { decrement: item.qty },
                version: { increment: 1 },
              },
            });

            if (updateResult.count === 0) {
              // Lock failure or stock depleted concurrently
              throw new ConflictException(
                'Gagal mereservasi stok, silahkan coba lagi',
              );
            }

            const itemPrice = Number(ticketType.price);
            totalAmount += itemPrice * item.qty;

            orderItemsData.push({
              ticketTypeId: item.ticketTypeId,
              qty: item.qty,
              price: itemPrice,
            });
          }

          // Order expires in 15 minutes
          const expiresAt = new Date();
          expiresAt.setMinutes(expiresAt.getMinutes() + 15);

          const newOrder = await tx.order.create({
            data: {
              userId,
              status: OrderStatus.PENDING,
              totalAmount,
              expiresAt,
              orderItems: {
                create: orderItemsData,
              },
              payment: {
                create: {
                  status: PaymentStatus.PENDING,
                  idempotencyKey: uuidv4(),
                },
              },
            },
            include: {
              orderItems: {
                include: { ticketType: true },
              },
              payment: {
                select: {
                  id: true,
                  status: true,
                  method: true,
                  paidAt: true,
                  orderId: true,
                  createdAt: true,
                  updatedAt: true
                }
              },
            },
          });

          return newOrder;
        });
      } catch (error) {
        // We only retry on optimistic locking conflicts
        if (error instanceof ConflictException) {
          return null; // Return null to trigger retry in `withRetry`
        }
        throw error; // Other errors (BadRequest, NotFound) should abort immediately
      }
    }, 15);

    if (!order) {
      throw new ConflictException('Gagal membuat pesanan, silahkan coba lagi');
    }

    await this.rabbitmqProducer.publishOrderCreated({ orderId: order.id });
    
    await this.rabbitmqProducer.publishSendEmail({
      type: 'ORDER_CONFIRMATION',
      to: user.email,
      userId: user.id,
      data: {
        name: user.name,
        orderId: order.id,
        totalAmount: order.totalAmount.toNumber(),
      },
    });

    return order;
  }
}
