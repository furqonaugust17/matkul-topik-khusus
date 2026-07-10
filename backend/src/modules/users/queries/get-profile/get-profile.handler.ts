import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetProfileQuery } from './get-profile.query';
import { PrismaService } from '../../../../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';
import { RedisService } from '../../../redis/redis.service';


@QueryHandler(GetProfileQuery)
export class GetProfileHandler implements IQueryHandler<GetProfileQuery> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}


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
    const cacheKey = `user:profile:${query.userId}`;
    const cachedProfile = await this.redisService.get(cacheKey);

    if (cachedProfile) {
      return cachedProfile;
    }

    const user = await this.prisma.user.findUnique({
      where: { id: query.userId, isDeleted: false },
    });
    
    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    const result = this.excludePassword(user);
    await this.redisService.set(cacheKey, result, 5 * 60 * 1000);

    return result;
  }
}
