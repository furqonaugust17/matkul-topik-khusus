import { PrismaService } from '../../../prisma/prisma.service';
import { TicketType } from '@prisma/client';

export async function decrementStockWithOptimisticLock(
  prisma: PrismaService,
  ticketTypeId: string,
  qty: number,
  currentVersion: number,
): Promise<TicketType | null> {
  const result = await prisma.ticketType.updateMany({
    where: {
      id: ticketTypeId,
      version: currentVersion,
      stockAvailable: { gte: qty },
    },
    data: {
      stockAvailable: { decrement: qty },
      version: { increment: 1 },
    },
  });

  if (result.count === 0) return null; // conflict or insufficient stock

  return prisma.ticketType.findUnique({
    where: { id: ticketTypeId },
  });
}

export async function incrementStock(
  prisma: PrismaService,
  ticketTypeId: string,
  qty: number,
): Promise<void> {
  await prisma.ticketType.update({
    where: { id: ticketTypeId },
    data: {
      stockAvailable: { increment: qty },
      version: { increment: 1 },
    },
  });
}

export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
): Promise<T> {
  let attempt = 0;
  while (attempt < maxRetries) {
    try {
      const result = await operation();
      if (result) {
        return result;
      }
    } catch (error) {
      // In case of other errors, we can throw them directly
      throw error;
    }
    // Add random jitter to prevent thunder herd
    const delay = Math.floor(Math.random() * 50 * Math.pow(2, attempt));
    await new Promise((resolve) => setTimeout(resolve, delay));
    
    attempt++;
  }
  throw new Error('Gagal memproses setelah maksimal percobaan');
}
