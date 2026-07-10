import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { ListUsersDto } from './dto/list-users.dto';
import { Prisma, Role } from '@prisma/client';

@Injectable()
export class UsersService {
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

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId, isDeleted: false },
    });
    
    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    return this.excludePassword(user);
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.update({
      where: { id: userId, isDeleted: false },
      data: dto,
    });
    
    return this.excludePassword(user);
  }

  async listUsers(query: ListUsersDto) {
    const { page = '1', limit = '10', role, search } = query;
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    const where: Prisma.UserWhereInput = {
      isDeleted: false,
    };

    if (role) {
      where.role = role;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: users.map((user: Prisma.UserGetPayload<{}>) => this.excludePassword(user)),
      meta: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    };
  }

  async getUserById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id, isDeleted: false },
    });

    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    return this.excludePassword(user);
  }

  async updateUserRole(targetUserId: string, currentUserId: string, dto: UpdateRoleDto) {
    if (targetUserId === currentUserId) {
      throw new BadRequestException('Tidak dapat mengubah role diri sendiri');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: targetUserId, isDeleted: false },
    });

    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: targetUserId },
      data: { role: dto.role },
    });

    return this.excludePassword(updatedUser);
  }

  async deleteUser(targetUserId: string, currentUserId: string) {
    if (targetUserId === currentUserId) {
      throw new BadRequestException('Tidak dapat menghapus diri sendiri');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: targetUserId, isDeleted: false },
    });

    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    await this.prisma.user.update({
      where: { id: targetUserId },
      data: { isDeleted: true },
    });

    return { message: 'User berhasil dihapus' };
  }
}
