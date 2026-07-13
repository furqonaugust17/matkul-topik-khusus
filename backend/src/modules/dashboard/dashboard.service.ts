import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { GetSalesDto, GroupBy } from './dto/get-sales.dto';
import { EventStatus, OrderStatus, Role } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getSummary(organizerId?: string) {
    const cacheKey = organizerId
      ? `dashboard:summary:org:${organizerId}`
      : `dashboard:summary:admin`;
    const cached = await this.redis.get<any>(cacheKey);
    if (cached) return cached;

    const eventWhere = organizerId
      ? { organizerId, isDeleted: false }
      : { isDeleted: false };

    const [totalEvents, activeEvents] = await Promise.all([
      this.prisma.event.count({ where: eventWhere }),
      this.prisma.event.count({
        where: {
          ...eventWhere,
          status: EventStatus.PUBLISHED,
          startDate: { gt: new Date() },
        },
      }),
    ]);

    // Orders for organizer only include orders that have items from their events
    const orderWhere = organizerId
      ? {
          orderItems: { some: { ticketType: { event: { organizerId } } } },
        }
      : {};

    const orderGroupByStatus = await this.prisma.order.groupBy({
      by: ['status'],
      where: orderWhere,
      _count: { id: true },
    });

    const ordersByStatus = {
      PENDING: 0,
      PAID: 0,
      EXPIRED: 0,
      CANCELLED: 0,
    };
    let totalOrders = 0;

    orderGroupByStatus.forEach((group) => {
      ordersByStatus[group.status] = group._count.id;
      totalOrders += group._count.id;
    });

    // Total tickets sold and revenue
    // For organizers, we need to sum their specific items.
    // For admins, we can sum order items or just orders totalAmount. Let's sum orderItems for both to be consistent.
    const orderItemWhere = organizerId
      ? {
          order: { status: OrderStatus.PAID },
          ticketType: { event: { organizerId } },
        }
      : {
          order: { status: OrderStatus.PAID },
        };

    const orderItemStats = await this.prisma.orderItem.aggregate({
      where: orderItemWhere,
      _sum: {
        qty: true,
      },
    });

    const totalTicketsSold = orderItemStats._sum.qty || 0;

    // Revenue calculation
    // Since an order can have multiple items, for an organizer we must sum (qty * price) of their items only.
    let totalRevenue = 0;

    // We can do this in DB if we had raw query, or just sum it up here.
    // Prisma aggregate doesn't allow sum(qty * price) directly, so we fetch grouped or we can use raw query.
    // Let's use a simpler approach: fetch paid items and calculate
    const paidItems = await this.prisma.orderItem.findMany({
      where: orderItemWhere,
      select: { qty: true, price: true },
    });

    totalRevenue = paidItems.reduce((acc, item) => {
      return acc + item.qty * Number(item.price);
    }, 0);

    let result: any = {
      totalEvents,
      activeEvents,
      totalTicketsSold,
      totalRevenue,
      totalOrders,
    };

    if (!organizerId) {
      // Admin specific stats
      const totalUsers = await this.prisma.user.count({
        where: { isDeleted: false },
      });
      result = {
        ...result,
        totalUsers,
        ordersByStatus,
      };
    }

    // Cache for 60 seconds (60000 ms)
    await this.redis.set(cacheKey, result, 60000);

    return result;
  }

  async getEventSalesReport(eventId: string, organizerId?: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        ticketTypes: {
          include: {
            orderItems: {
              where: { order: { status: OrderStatus.PAID } },
              include: { tickets: true },
            },
          },
        },
      },
    });

    if (!event) throw new NotFoundException('Event not found');
    if (organizerId && event.organizerId !== organizerId) {
      throw new ForbiddenException('You do not have access to this event');
    }

    let totalRevenue = 0;
    let totalTicketsSold = 0;

    // To count unique orders, we use a Set
    const orderIds = new Set<string>();
    const isEventEnded = new Date() > new Date(event.endDate);

    const ticketTypes = event.ticketTypes.map((tt) => {
      let stockSold = 0;
      let revenue = 0;
      let checkedInCount = 0;
      let notCheckedInCount = 0;
      let forfeitedCount = 0;

      tt.orderItems.forEach((item) => {
        orderIds.add(item.orderId);
        stockSold += item.qty;
        revenue += item.qty * Number(item.price);

        item.tickets.forEach(ticket => {
          if (ticket.status === 'USED') {
            checkedInCount++;
          } else if (ticket.status === 'ISSUED') {
            if (isEventEnded) {
              forfeitedCount++;
            } else {
              notCheckedInCount++;
            }
          }
        });
      });

      totalRevenue += revenue;
      totalTicketsSold += stockSold;

      return {
        name: tt.name,
        price: Number(tt.price),
        stockTotal: tt.stockTotal,
        stockSold,
        stockAvailable: tt.stockAvailable,
        revenue,
        checkedInCount,
        notCheckedInCount,
        forfeitedCount,
      };
    });

    return {
      eventId: event.id,
      eventTitle: event.title,
      ticketTypes,
      totalRevenue,
      totalTicketsSold,
      orderCount: orderIds.size,
    };
  }

  async getSalesReport(dto: GetSalesDto, organizerId?: string) {
    const { dateFrom, dateTo, eventId, groupBy } = dto;

    const whereClause: any = {
      order: {
        status: OrderStatus.PAID,
        createdAt: {
          gte: new Date(dateFrom),
          lte: new Date(dateTo),
        },
      },
    };

    if (eventId) {
      whereClause.ticketType = { eventId };
      if (organizerId) {
        whereClause.ticketType.event = { organizerId };
      }
    } else if (organizerId) {
      whereClause.ticketType = { event: { organizerId } };
    }

    const orderItems = await this.prisma.orderItem.findMany({
      where: whereClause,
      include: {
        order: { select: { id: true, createdAt: true } },
        ticketType: {
          select: { name: true, event: { select: { title: true } } },
        },
      },
    });

    // Grouping
    const groupedData = new Map<string, any>();

    orderItems.forEach((item) => {
      const date = new Date(item.order.createdAt);
      let periodKey = '';

      if (groupBy === GroupBy.DAY) {
        periodKey = date.toISOString().split('T')[0];
      } else if (groupBy === GroupBy.MONTH) {
        periodKey = date.toISOString().slice(0, 7); // YYYY-MM
      } else if (groupBy === GroupBy.WEEK) {
        // Simple ISO week approach
        const d = new Date(
          Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
        );
        const dayNum = d.getUTCDay() || 7;
        d.setUTCDate(d.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        const weekNo = Math.ceil(
          ((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7,
        );
        periodKey = `${d.getUTCFullYear()}-W${weekNo.toString().padStart(2, '0')}`;
      }

      if (!groupedData.has(periodKey)) {
        groupedData.set(periodKey, {
          period: periodKey,
          ticketsSold: 0,
          revenue: 0,
          orderIds: new Set<string>(),
        });
      }

      const group = groupedData.get(periodKey);
      group.ticketsSold += item.qty;
      group.revenue += item.qty * Number(item.price);
      group.orderIds.add(item.orderId);
    });

    const result = Array.from(groupedData.values()).map((g) => ({
      period: g.period,
      ticketsSold: g.ticketsSold,
      revenue: g.revenue,
      orderCount: g.orderIds.size,
    }));

    // Sort by period
    result.sort((a, b) => a.period.localeCompare(b.period));

    return result;
  }

  async exportSalesReport(
    dto: GetSalesDto,
    organizerId?: string,
  ): Promise<string> {
    const { dateFrom, dateTo, eventId } = dto;

    const whereClause: any = {
      order: {
        status: OrderStatus.PAID,
        createdAt: {
          gte: new Date(dateFrom),
          lte: new Date(dateTo),
        },
      },
    };

    if (eventId) {
      whereClause.ticketType = { eventId };
      if (organizerId) {
        whereClause.ticketType.event = { organizerId };
      }
    } else if (organizerId) {
      whereClause.ticketType = { event: { organizerId } };
    }

    const orderItems = await this.prisma.orderItem.findMany({
      where: whereClause,
      include: {
        order: { select: { id: true, createdAt: true } },
        ticketType: {
          select: {
            name: true,
            price: true,
            event: { select: { title: true } },
          },
        },
      },
      orderBy: { order: { createdAt: 'asc' } },
    });

    const header = [
      'Date',
      'Event Name',
      'Ticket Type',
      'Qty Sold',
      'Price',
      'Revenue',
    ];
    const rows = orderItems.map((item) => {
      const date = new Date(item.order.createdAt).toISOString().split('T')[0];
      const revenue = item.qty * Number(item.price);
      return [
        date,
        `"${item.ticketType.event.title.replace(/"/g, '""')}"`,
        `"${item.ticketType.name.replace(/"/g, '""')}"`,
        item.qty.toString(),
        Number(item.ticketType.price).toString(),
        revenue.toString(),
      ];
    });

    return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }
}
