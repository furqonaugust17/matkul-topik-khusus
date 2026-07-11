import { decrementStockWithOptimisticLock, incrementStock, withRetry } from './optimistic-locking.util';
import { createPrismaMock, MockPrismaService } from '../../../../test/utils/prisma.mock';
import { PrismaService } from '../../../prisma/prisma.service';

describe('Optimistic Locking Util', () => {
  let prisma: MockPrismaService;

  beforeEach(() => {
    prisma = createPrismaMock();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('decrementStockWithOptimisticLock', () => {
    it('should successfully decrement stock when sufficient and version matches', async () => {
      prisma.ticketType.updateMany.mockResolvedValue({ count: 1 });
      const mockResult = { id: 'ticket-1', stockAvailable: 9, version: 2 };
      prisma.ticketType.findUnique.mockResolvedValue(mockResult);

      const result = await decrementStockWithOptimisticLock(prisma as unknown as PrismaService, 'ticket-1', 1, 1);

      expect(prisma.ticketType.updateMany).toHaveBeenCalledWith({
        where: {
          id: 'ticket-1',
          version: 1,
          stockAvailable: { gte: 1 },
        },
        data: {
          stockAvailable: { decrement: 1 },
          version: { increment: 1 },
        },
      });
      expect(prisma.ticketType.findUnique).toHaveBeenCalledWith({ where: { id: 'ticket-1' } });
      expect(result).toEqual(mockResult);
    });

    it('should fail (return null) if stock is insufficient or version mismatches', async () => {
      prisma.ticketType.updateMany.mockResolvedValue({ count: 0 }); // 0 updated means condition not met

      const result = await decrementStockWithOptimisticLock(prisma as unknown as PrismaService, 'ticket-1', 10, 1);

      expect(prisma.ticketType.updateMany).toHaveBeenCalled();
      expect(prisma.ticketType.findUnique).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });
  });

  describe('incrementStock', () => {
    it('should successfully increment stock and version', async () => {
      await incrementStock(prisma as unknown as PrismaService, 'ticket-1', 2);

      expect(prisma.ticketType.update).toHaveBeenCalledWith({
        where: { id: 'ticket-1' },
        data: {
          stockAvailable: { increment: 2 },
          version: { increment: 1 },
        },
      });
    });
  });

  describe('withRetry', () => {
    it('should return result on first try', async () => {
      const operation = jest.fn().mockResolvedValue('success');
      const result = await withRetry(operation);
      
      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(1);
    });

    it('should retry and succeed on subsequent attempt', async () => {
      const operation = jest.fn()
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce('success');
      
      const result = await withRetry(operation);
      
      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(2);
    });

    it('should throw error after max retries if always null', async () => {
      const operation = jest.fn().mockResolvedValue(null);
      
      await expect(withRetry(operation, 3)).rejects.toThrow('Gagal memproses setelah maksimal percobaan');
      expect(operation).toHaveBeenCalledTimes(3);
    });
  });
});
