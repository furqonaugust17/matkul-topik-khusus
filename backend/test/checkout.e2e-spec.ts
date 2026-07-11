import { TestApp } from './utils/test-app';
import request from 'supertest';
import { PaymentStatus, OrderStatus, Role, TicketStatus } from '@prisma/client';
import { GenerateTicketConsumer } from '../src/modules/tickets/consumers/generate-ticket.consumer';
import { PaymentSimulationStatus } from '../src/modules/payments/dto/simulate-payment.dto';

describe('Checkout Flow & Payment Idempotency (e2e)', () => {
  let testApp: TestApp;
  let app: any;
  let organizerToken: string;
  let customerToken: string;
  let eventId: string;
  let ticketTypeId: string;
  let categoryId: string;
  let venueId: string;

  beforeAll(async () => {
    testApp = await TestApp.create();
    app = testApp.app.getHttpServer();
  });

  afterAll(async () => {
    await testApp.close();
  });

  // Since it's a flow, we use a single test database and don't cleanup per test 
  // until the flow is complete, but to be clean, we can just run everything in one describe block.
  // We'll clean up BEFORE all.
  beforeAll(async () => {
    await testApp.cleanupDatabase();

    // 1. Register & Login Organizer
    await request(app).post('/api/v1/auth/register').send({
      name: 'Flow Org', email: 'floworg@test.com', password: 'Password123', role: Role.ORGANIZER,
    });
    await testApp.prisma.user.updateMany({ data: { isEmailVerified: true } });
    await testApp.prisma.user.updateMany({
      where: { email: { contains: 'org' } },
      data: { role: Role.ORGANIZER },
    });
    const orgLogin = await request(app).post('/api/v1/auth/login').send({ email: 'floworg@test.com', password: 'Password123' });
    organizerToken = orgLogin.body.data.accessToken;

    // 2. Register & Login Customer
    await request(app).post('/api/v1/auth/register').send({
      name: 'Flow Cust', email: 'flowcust@test.com', password: 'Password123', role: Role.CUSTOMER,
    });
    await testApp.prisma.user.updateMany({ data: { isEmailVerified: true } });
    await testApp.prisma.user.updateMany({
      where: { email: { contains: 'org' } },
      data: { role: Role.ORGANIZER },
    });
    const custLogin = await request(app).post('/api/v1/auth/login').send({ email: 'flowcust@test.com', password: 'Password123' });
    customerToken = custLogin.body.data.accessToken;

    // 3. Create Event & Ticket Type
    const category = await testApp.prisma.category.create({ data: { name: 'Music' } });
    categoryId = category.id;
    const venue = await testApp.prisma.venue.create({ data: { name: 'Test Venue', address: 'Jl. Test', capacity: 100 } });
    venueId = venue.id;

    const eventRes = await request(app)
      .post('/api/v1/events')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({
        title: 'Checkout Event',
        description: 'Desc',
        startDate: new Date(Date.now() + 86400000).toISOString(),
        endDate: new Date(Date.now() + 172800000).toISOString(),
        categoryId,
        venueId,
      });
    eventId = eventRes.body.data.id;

    const ttRes = await request(app)
      .post(`/api/v1/events/${eventId}/ticket-types`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({
        eventId,
        name: 'VIP',
        price: 500,
        stockTotal: 10,
      });
    ticketTypeId = ttRes.body.data.id;

    await request(app)
      .patch(`/api/v1/events/${eventId}/publish`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .expect(200);
  });

  describe('Full Checkout to Payment Flow', () => {
    let orderId: string;

    it('should checkout successfully and reserve stock (201)', async () => {
      const initialTicketType = await testApp.prisma.ticketType.findUnique({ where: { id: ticketTypeId } });
      expect(initialTicketType?.stockAvailable).toBe(10);

      const res = await request(app)
        .post('/api/v1/orders/checkout')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          items: [{ ticketTypeId, qty: 2 }],
        })
        .expect(201);

      orderId = res.body.data.id;
      expect(res.body.data.status).toBe(OrderStatus.PENDING);
      
      const updatedTicketType = await testApp.prisma.ticketType.findUnique({ where: { id: ticketTypeId } });
      expect(updatedTicketType?.stockAvailable).toBe(8); // Reduced by 2
    });

    it('should simulate successful payment and issue tickets (200)', async () => {
      const res = await request(app)
        .post(`/api/v1/payments/${orderId}/simulate`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          status: PaymentSimulationStatus.SUCCESS,
        })
        .expect(200);

      expect(res.body.data.payment.status).toBe(PaymentStatus.SUCCESS);

      const order = await testApp.prisma.order.findUnique({ where: { id: orderId } });
      expect(order?.status).toBe(OrderStatus.PAID);

      // Verify tickets generated (with manual consumer call since RabbitMQ is mocked)
      const generateTicketConsumer = testApp.app.get(GenerateTicketConsumer);
      await generateTicketConsumer.handle({
        orderId,
        messageId: 'test-message-id',
        timestamp: new Date().toISOString(),
        correlationId: 'test-correlation-id',
        payload: {},
      });

      const tickets = await testApp.prisma.ticket.findMany({
        where: { orderItem: { orderId } }
      });
      expect(tickets.length).toBe(2);
      expect(tickets[0].status).toBe(TicketStatus.ISSUED);
    });

    it('should be idempotent for duplicate payment simulate (200)', async () => {
      // Simulate same payment again
      const res = await request(app)
        .post(`/api/v1/payments/${orderId}/simulate`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          status: PaymentSimulationStatus.SUCCESS,
        })
        .expect(200);

      expect(res.body.data.message).toContain('sudah diproses');
      
      // Verify no extra tickets generated
      const tickets = await testApp.prisma.ticket.findMany({
        where: { orderItem: { orderId } }
      });
      expect(tickets.length).toBe(2);
    });
  });

  describe('Checkout Cancellation Flow', () => {
    let orderId: string;

    it('should create new order (201)', async () => {
      const res = await request(app)
        .post('/api/v1/orders/checkout')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          items: [{ ticketTypeId, qty: 1 }],
        })
        .expect(201);
      
      orderId = res.body.data.id;
    });

    it('should cancel the order and return stock (200)', async () => {
      const preCancelTicketType = await testApp.prisma.ticketType.findUnique({ where: { id: ticketTypeId } });
      const currentStock = preCancelTicketType?.stockAvailable || 0;

      await request(app)
        .patch(`/api/v1/orders/${orderId}/cancel`)
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);

      const postCancelTicketType = await testApp.prisma.ticketType.findUnique({ where: { id: ticketTypeId } });
      expect(postCancelTicketType?.stockAvailable).toBe(currentStock + 1);

      const order = await testApp.prisma.order.findUnique({ where: { id: orderId } });
      expect(order?.status).toBe(OrderStatus.CANCELLED);
    });
  });

  describe('Payment Failed Flow', () => {
    let orderId: string;

    it('should create new order (201)', async () => {
      const res = await request(app)
        .post('/api/v1/orders/checkout')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          items: [{ ticketTypeId, qty: 1 }],
        })
        .expect(201);
      
      orderId = res.body.data.id;
    });

    it('should simulate failed payment and return stock (200)', async () => {
      const preTicketType = await testApp.prisma.ticketType.findUnique({ where: { id: ticketTypeId } });
      const currentStock = preTicketType?.stockAvailable || 0;

      await request(app)
        .post(`/api/v1/payments/${orderId}/simulate`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          status: PaymentSimulationStatus.FAILED,
        })
        .expect(200);

      const postTicketType = await testApp.prisma.ticketType.findUnique({ where: { id: ticketTypeId } });
      expect(postTicketType?.stockAvailable).toBe(currentStock + 1);

      const order = await testApp.prisma.order.findUnique({ where: { id: orderId } });
      expect(order?.status).toBe(OrderStatus.CANCELLED);
    });
  });
});
