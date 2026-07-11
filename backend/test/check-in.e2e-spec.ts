import { TestApp } from './utils/test-app';
import request from 'supertest';
import { TicketStatus, Role } from '@prisma/client';
import { GenerateTicketConsumer } from '../src/modules/tickets/consumers/generate-ticket.consumer';
import { PaymentSimulationStatus } from '../src/modules/payments/dto/simulate-payment.dto';
import { QrTokenService } from '../src/modules/tickets/qr-token.service';

describe('Check-in Endpoints (e2e)', () => {
  let testApp: TestApp;
  let app: any;
  let organizerToken: string;
  let customerToken: string;
  let organizerId: string;
  let ticketId: string;
  let qrToken: string;
  let qrTokenService: QrTokenService;

  beforeAll(async () => {
    testApp = await TestApp.create();
    app = testApp.app.getHttpServer();
    qrTokenService = testApp.app.get(QrTokenService);
  });

  afterAll(async () => {
    await testApp.close();
  });

  beforeAll(async () => {
    await testApp.cleanupDatabase();

    // Setup Organizer
    await request(app).post('/api/v1/auth/register').send({
      name: 'Checkin Org', email: 'checkinorg@test.com', password: 'Password123', role: Role.ORGANIZER,
    });
    await testApp.prisma.user.updateMany({ data: { isEmailVerified: true } });
    await testApp.prisma.user.updateMany({
      where: { email: { contains: 'org' } },
      data: { role: Role.ORGANIZER },
    });
    const orgLogin = await request(app).post('/api/v1/auth/login').send({ email: 'checkinorg@test.com', password: 'Password123' });
    organizerToken = orgLogin.body.data.accessToken;
    const orgUser = await testApp.prisma.user.findUnique({ where: { email: 'checkinorg@test.com' } });
    organizerId = orgUser!.id;

    // Setup Customer
    await request(app).post('/api/v1/auth/register').send({
      name: 'Checkin Cust', email: 'checkincust@test.com', password: 'Password123', role: Role.CUSTOMER,
    });
    await testApp.prisma.user.updateMany({ data: { isEmailVerified: true } });
    await testApp.prisma.user.updateMany({
      where: { email: { contains: 'org' } },
      data: { role: Role.ORGANIZER },
    });
    const custLogin = await request(app).post('/api/v1/auth/login').send({ email: 'checkincust@test.com', password: 'Password123' });
    customerToken = custLogin.body.data.accessToken;

    // Create Event & Ticket Type
    const category = await testApp.prisma.category.create({ data: { name: 'Music' } });
    const venue = await testApp.prisma.venue.create({ data: { name: 'Test Venue', address: 'Jl. Test', capacity: 100 } });
    
    const eventRes = await request(app).post('/api/v1/events').set('Authorization', `Bearer ${organizerToken}`).send({
      title: 'Checkin Event', description: 'Desc', startDate: new Date(Date.now() + 86400000).toISOString(), endDate: new Date(Date.now() + 172800000).toISOString(), categoryId: category.id, venueId: venue.id,
    });
    const eventId = eventRes.body.data.id;

    const ttRes = await request(app).post(`/api/v1/events/${eventId}/ticket-types`).set('Authorization', `Bearer ${organizerToken}`).send({
      eventId, name: 'VIP', price: 500, stockTotal: 10,
    });
    const ticketTypeId = ttRes.body.data.id;

    await request(app).patch(`/api/v1/events/${eventId}/publish`).set('Authorization', `Bearer ${organizerToken}`);

    // Checkout
    const orderRes = await request(app).post('/api/v1/orders/checkout').set('Authorization', `Bearer ${customerToken}`).send({
      items: [{ ticketTypeId, qty: 1 }],
    });
    const orderId = orderRes.body.data.id;

    // Pay
    await request(app).post(`/api/v1/payments/${orderId}/simulate`).set('Authorization', `Bearer ${customerToken}`).send({
      status: PaymentSimulationStatus.SUCCESS,
    });

    // Since RabbitMQ is mocked, manually invoke ticket generation
    const generateTicketConsumer = testApp.app.get(GenerateTicketConsumer);
    await generateTicketConsumer.handle({
      orderId,
      messageId: 'test-message-id',
      timestamp: new Date().toISOString(),
      correlationId: 'test-correlation-id',
      payload: {},
    });

    const tickets = await testApp.prisma.ticket.findMany({ where: { orderItem: { orderId } } });
    ticketId = tickets[0]?.id;

    // Generate Token manually for test
    qrToken = qrTokenService.signTicketToken(ticketId, eventId, ticketTypeId);
  });

  describe('/api/v1/check-in (POST)', () => {
    it('should check in successfully (200, VALID)', async () => {
      const res = await request(app)
        .post('/api/v1/check-in')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({ qrToken })
        .expect(200);

      expect(res.body.data.status).toBe('VALID');
      expect(res.body.data.message).toContain('Check-in berhasil');

      const ticketInDb = await testApp.prisma.ticket.findUnique({ where: { id: ticketId } });
      expect(ticketInDb?.status).toBe(TicketStatus.USED);
      expect(ticketInDb?.usedAt).toBeDefined();
    });

    it('should return ALREADY_USED for duplicate check in (200, ALREADY_USED)', async () => {
      const res = await request(app)
        .post('/api/v1/check-in')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({ qrToken })
        .expect(200);

      expect(res.body.data.status).toBe('ALREADY_USED');
    });

    it('should return INVALID for wrong token (200, INVALID)', async () => {
      const res = await request(app)
        .post('/api/v1/check-in')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({ qrToken: 'invalid-token' })
        .expect(200);

      expect(res.body.data.status).toBe('INVALID');
    });

    it('should forbid organizer checking in others event (403)', async () => {
      // Create another org
      await request(app).post('/api/v1/auth/register').send({
        name: 'Other Org', email: 'otherorg@test.com', password: 'Password123', role: Role.ORGANIZER,
      });
      await testApp.prisma.user.updateMany({ data: { isEmailVerified: true } });
    await testApp.prisma.user.updateMany({
      where: { email: { contains: 'org' } },
      data: { role: Role.ORGANIZER },
    });
      const otherOrgLogin = await request(app).post('/api/v1/auth/login').send({ email: 'otherorg@test.com', password: 'Password123' });
      const otherOrgToken = otherOrgLogin.body.data.accessToken;

      await request(app)
        .post('/api/v1/check-in')
        .set('Authorization', `Bearer ${otherOrgToken}`)
        .send({ qrToken }) // Token is from first org's event
        .expect(403);
    });
  });
});
