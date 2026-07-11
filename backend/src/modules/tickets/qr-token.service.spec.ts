import { Test, TestingModule } from '@nestjs/testing';
import { QrTokenService } from './qr-token.service';
import * as jwt from 'jsonwebtoken';

describe('QrTokenService', () => {
  let service: QrTokenService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [QrTokenService],
    }).compile();

    service = module.get<QrTokenService>(QrTokenService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const ticketId = 'ticket-1';
  const eventId = 'event-1';
  const ticketTypeId = 'ticketType-1';

  it('should sign ticket token successfully', () => {
    const token = service.signTicketToken(ticketId, eventId, ticketTypeId);
    expect(token).toBeDefined();
    
    // Verify payload
    const decoded = jwt.decode(token) as any;
    expect(decoded.ticketId).toBe(ticketId);
    expect(decoded.eventId).toBe(eventId);
    expect(decoded.ticketTypeId).toBe(ticketTypeId);
  });

  it('should verify ticket token successfully', () => {
    const token = service.signTicketToken(ticketId, eventId, ticketTypeId);
    const decoded = service.verifyTicketToken(token);

    expect(decoded).toBeDefined();
    expect(decoded?.ticketId).toBe(ticketId);
    expect(decoded?.eventId).toBe(eventId);
    expect(decoded?.ticketTypeId).toBe(ticketTypeId);
  });

  it('should return null if token is signed with wrong secret', () => {
    const wrongToken = jwt.sign(
      { ticketId, eventId, ticketTypeId, type: 'ticket' },
      'wrong-secret',
    );

    const decoded = service.verifyTicketToken(wrongToken);
    expect(decoded).toBeNull();
  });

  it('should return null if token is expired', () => {
    const expiredToken = jwt.sign(
      { ticketId, eventId, ticketTypeId, type: 'ticket' },
      process.env.QR_SECRET || 'default-qr-secret-for-dev',
      { expiresIn: '-1s' } // Expired 1 second ago
    );

    const decoded = service.verifyTicketToken(expiredToken);
    expect(decoded).toBeNull();
  });
});
