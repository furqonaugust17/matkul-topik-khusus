import { ForbiddenException } from '@nestjs/common';
import { Role } from '@prisma/client';

export function checkEventOwnership(
  eventOrganizerId: string,
  userId: string,
  userRole: Role,
) {
  if (userRole === Role.SUPER_ADMIN || userRole === Role.ADMIN) {
    return; // Admin/Super Admin can skip check
  }

  if (userRole === Role.ORGANIZER) {
    if (eventOrganizerId !== userId) {
      throw new ForbiddenException('Anda tidak memiliki akses ke event ini');
    }
    return;
  }

  throw new ForbiddenException('Akses ditolak');
}
