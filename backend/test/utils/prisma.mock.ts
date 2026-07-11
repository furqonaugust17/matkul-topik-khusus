import { PrismaClient } from '@prisma/client';

export type MockPrismaService = {
  [K in keyof PrismaClient]: {
    findUnique: jest.Mock;
    findFirst: jest.Mock;
    findMany: jest.Mock;
    create: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
    count: jest.Mock;
    updateMany: jest.Mock;
    deleteMany: jest.Mock;
  };
} & {
  $transaction: jest.Mock;
};

const mockModel = () => ({
  findUnique: jest.fn(),
  findFirst: jest.fn(),
  findMany: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  count: jest.fn(),
  updateMany: jest.fn(),
  deleteMany: jest.fn(),
});

export const createPrismaMock = (): MockPrismaService => {
  const mock: any = {
    user: mockModel(),
    event: mockModel(),
    ticketType: mockModel(),
    order: mockModel(),
    payment: mockModel(),
    ticket: mockModel(),
    category: mockModel(),
    venue: mockModel(),
  };

  mock.$transaction = jest.fn((cb) => {
    return typeof cb === 'function' ? cb(mock) : cb;
  });

  return mock as MockPrismaService;
};
