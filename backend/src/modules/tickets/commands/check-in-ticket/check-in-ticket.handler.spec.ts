import { Test, TestingModule } from '@nestjs/testing';
import { CheckInTicketHandler } from './check-in-ticket.handler';
import { PrismaService } from '../../../../prisma/prisma.service';
import { QrTokenService } from '../../qr-token.service';
import { RabbitMQProducerService } from '../../../rabbitmq/rabbitmq-producer.service';
import { createPrismaMock, MockPrismaService } from '../../../../../test/utils/prisma.mock';
import { createRabbitMQMock } from '../../../../../test/utils/rabbitmq.mock';
import { CheckInTicketCommand } from './check-in-ticket.command';
import { ForbiddenException } from '@nestjs/common';
import { Role, TicketStatus } from '@prisma/client';

describe('CheckInTicketHandler', () => {
  let handler: CheckInTicketHandler;
  let prisma: MockPrismaService;
  let qrTokenService: { verifyTicketToken: jest.Mock };
  let rabbitmq: ReturnType<typeof createRabbitMQMock>;

  beforeEach(async () => {
    prisma = createPrismaMock();
    qrTokenService = { verifyTicketToken: jest.fn() };
    rabbitmq = createRabbitMQMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CheckInTicketHandler,
        { provide: PrismaService, useValue: prisma },
        { provide: QrTokenService, useValue: qrTokenService },
        { provide: RabbitMQProducerService, useValue: rabbitmq },
      ],
    }).compile();

    handler = module.get<CheckInTicketHandler>(CheckInTicketHandler);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const validTicket = {
    id: 'ticket-1',
    status: TicketStatus.ISSUED,
    orderItem: {
      ticketType: {
        name: 'Regular',
        event: { id: 'event-1', title: 'Test Event', organizerId: 'org-1' },
      },
      order: {
        user: { name: 'Attendee', email: 'attendee@example.com' },
      },
    },
  };

  const command = new CheckInTicketCommand('valid-token', 'org-1', Role.ORGANIZER);

  it('should successfully check in an ISSUED ticket', async () => {
    qrTokenService.verifyTicketToken.mockReturnValue({ ticketId: 'ticket-1' });
    prisma.ticket.findUnique.mockResolvedValue(validTicket);
    prisma.ticket.updateMany.mockResolvedValue({ count: 1 });

    const result = await handler.execute(command);

    expect(prisma.ticket.updateMany).toHaveBeenCalledWith({
      where: { id: 'ticket-1', status: TicketStatus.ISSUED },
      data: { status: TicketStatus.USED, usedAt: expect.any(Date) },
    });
    expect(rabbitmq.publishTicketCheckedIn).toHaveBeenCalledWith({
      ticketId: 'ticket-1',
      eventId: 'event-1',
      checkedInAt: expect.any(Date),
    });
    expect(result.status).toBe('VALID');
  });

  it('should return INVALID if token is invalid', async () => {
    qrTokenService.verifyTicketToken.mockReturnValue(null);

    const result = await handler.execute(command);

    expect(result.status).toBe('INVALID');
    expect(prisma.ticket.updateMany).not.toHaveBeenCalled();
  });

  it('should return ALREADY_USED if ticket is already USED', async () => {
    qrTokenService.verifyTicketToken.mockReturnValue({ ticketId: 'ticket-1' });
    prisma.ticket.findUnique.mockResolvedValue({ ...validTicket, status: TicketStatus.USED, usedAt: new Date() });

    const result = await handler.execute(command);

    expect(result.status).toBe('ALREADY_USED');
    expect(prisma.ticket.updateMany).not.toHaveBeenCalled();
  });

  it('should fail with ForbiddenException if organizer does not own event', async () => {
    qrTokenService.verifyTicketToken.mockReturnValue({ ticketId: 'ticket-1' });
    prisma.ticket.findUnique.mockResolvedValue(validTicket);
    
    const commandWrongOrg = new CheckInTicketCommand('valid-token', 'wrong-org', Role.ORGANIZER);

    await expect(handler.execute(commandWrongOrg)).rejects.toThrow(ForbiddenException);
    expect(prisma.ticket.updateMany).not.toHaveBeenCalled();
  });
});
