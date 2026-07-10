import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetProfileQuery } from './get-profile.query';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

@QueryHandler(GetProfileQuery)
export class GetProfileHandler implements IQueryHandler<GetProfileQuery> {
  constructor(private readonly prisma: PrismaService) {}

  private excludePassword(user: any) {
    if (user) {
      delete user.passwordHash;
      delete user.emailVerificationToken;
      delete user.resetPasswordToken;
      delete user.resetPasswordExpiry;
    }
    return user;
  }

  async execute(query: GetProfileQuery) {
    const user = await this.prisma.user.findUnique({
      where: { id: query.userId, isDeleted: false },
    });
    
    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    return this.excludePassword(user);
  }
}
