import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetVenueByIdQuery } from './get-venue-by-id.query';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

@QueryHandler(GetVenueByIdQuery)
export class GetVenueByIdHandler implements IQueryHandler<GetVenueByIdQuery> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: GetVenueByIdQuery) {
    const { id } = query;

    const venue = await this.prisma.venue.findUnique({
      where: { id },
    });

    if (!venue) {
      throw new NotFoundException('Venue tidak ditemukan');
    }

    return venue;
  }
}
