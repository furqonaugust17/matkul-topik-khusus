import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetVenuesQuery } from './get-venues.query';
import { PrismaService } from '../../../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@QueryHandler(GetVenuesQuery)
export class GetVenuesHandler implements IQueryHandler<GetVenuesQuery> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: GetVenuesQuery) {
    const { page = 1, limit = 10, search } = query.dto;
    const skip = (page - 1) * limit;
    const take = limit;

    const where: Prisma.VenueWhereInput = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [venues, total] = await Promise.all([
      this.prisma.venue.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.venue.count({ where }),
    ]);

    return {
      data: venues,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
