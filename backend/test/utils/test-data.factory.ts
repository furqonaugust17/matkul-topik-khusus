import { Role, User, Event, TicketType, Order, OrderStatus, EventStatus, Prisma } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

export const createMockUser = (overrides?: Partial<User>): User => ({
  id: uuidv4(),
  email: 'test@example.com',
  passwordHash: 'hashed_password',
  name: 'Test User',
  role: Role.CUSTOMER,
  isEmailVerified: true,
  emailVerificationToken: null,
  resetPasswordToken: null,
  resetPasswordExpiry: null,
  isDeleted: false,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

export const createMockEvent = (overrides?: Partial<Event>): Event => ({
  id: uuidv4(),
  title: 'Test Event',

  description: 'Test Description',
  startDate: new Date(Date.now() + 86400000), // Tomorrow
  endDate: new Date(Date.now() + 172800000), // Day after tomorrow
  status: 'PUBLISHED',
  categoryId: uuidv4(),
  venueId: uuidv4(),
  organizerId: uuidv4(),
  imageUrl: null,
  isDeleted: false,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

export const createMockTicketType = (overrides?: Partial<TicketType>): TicketType => ({
  id: uuidv4(),
  name: 'Regular',
  description: 'Regular Ticket',
  price: new Prisma.Decimal(100),
  stockTotal: 100,
  stockAvailable: 100,
  version: 1,
  eventId: uuidv4(),
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

export const createMockOrder = (overrides?: Partial<Order>): Order => ({
  id: uuidv4(),
  userId: uuidv4(),
  status: OrderStatus.PENDING,
  totalAmount: new Prisma.Decimal(100),
  expiresAt: new Date(Date.now() + 15 * 60000), // 15 mins from now
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});
