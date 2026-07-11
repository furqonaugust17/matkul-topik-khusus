import { TestApp } from './utils/test-app';
import request from 'supertest';
import { EventStatus, Role } from '@prisma/client';

describe('EventModule (e2e)', () => {
  let testApp: TestApp;
  let app: any;
  let organizerToken: string;
  let customerToken: string;
  let categoryId: string;
  let venueId: string;

  beforeAll(async () => {
    testApp = await TestApp.create();
    app = testApp.app.getHttpServer();

    // Create Category & Venue
    const category = await testApp.prisma.category.create({
      data: { name: 'Music' },
    });
    categoryId = category.id;

    const venue = await testApp.prisma.venue.create({
      data: { name: 'Test Venue', address: 'Jl. Test', capacity: 100 },
    });
    venueId = venue.id;
  });

  afterAll(async () => {
    await testApp.close();
  });

  afterEach(async () => {
    await testApp.cleanupDatabase();
    
    // Recreate category & venue after cleanup
    const category = await testApp.prisma.category.create({
      data: { name: 'Music' },
    });
    categoryId = category.id;

    const venue = await testApp.prisma.venue.create({
      data: { name: 'Test Venue', address: 'Jl. Test', capacity: 100 },
    });
    venueId = venue.id;
  });

  beforeEach(async () => {
    // Register and Login Organizer
    await request(app).post('/api/v1/auth/register').send({
      name: 'Org', email: 'org@test.com', password: 'Password123', role: Role.ORGANIZER,
    });
    await testApp.prisma.user.updateMany({ data: { isEmailVerified: true } });
    await testApp.prisma.user.updateMany({
      where: { email: { contains: 'org' } },
      data: { role: Role.ORGANIZER },
    });
    const orgLogin = await request(app).post('/api/v1/auth/login').send({ email: 'org@test.com', password: 'Password123' });
    organizerToken = orgLogin.body.data.accessToken;

    // Register and Login Customer
    await request(app).post('/api/v1/auth/register').send({
      name: 'Cust', email: 'cust@test.com', password: 'Password123', role: Role.CUSTOMER,
    });
    await testApp.prisma.user.updateMany({ data: { isEmailVerified: true } });
    await testApp.prisma.user.updateMany({
      where: { email: { contains: 'org' } },
      data: { role: Role.ORGANIZER },
    });
    const custLogin = await request(app).post('/api/v1/auth/login').send({ email: 'cust@test.com', password: 'Password123' });
    customerToken = custLogin.body.data.accessToken;
  });

  describe('/api/v1/events (POST)', () => {
    it('should create an event successfully as Organizer (201)', async () => {
      const createDto = {
        title: 'New Event',
        description: 'Desc',
        startDate: new Date(Date.now() + 86400000).toISOString(),
        endDate: new Date(Date.now() + 172800000).toISOString(),
        categoryId,
        venueId,
        bannerImage: 'http://img.com',
      };

      const res = await request(app)
        .post('/api/v1/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send(createDto)
        .expect(201);

      expect(res.body.data.title).toBe('New Event');
      expect(res.body.data.status).toBe(EventStatus.DRAFT);
    });

    it('should fail if Customer tries to create event (403)', async () => {
      await request(app)
        .post('/api/v1/events')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ title: 'New Event', description: 'Desc' })
        .expect(403);
    });
  });

  describe('/api/v1/events/:id/publish (PATCH)', () => {
    let eventId: string;

    beforeEach(async () => {
      // Setup event
      const res = await request(app)
        .post('/api/v1/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
          title: 'To Publish',
          description: 'Desc',
          startDate: new Date(Date.now() + 86400000).toISOString(),
          endDate: new Date(Date.now() + 172800000).toISOString(),
          categoryId,
          venueId,
        });
      eventId = res.body.data.id;
    });

    it('should fail to publish if event has no ticket types (400)', async () => {
      await request(app)
        .patch(`/api/v1/events/${eventId}/publish`)
        .set('Authorization', `Bearer ${organizerToken}`)
        .expect(400); // Bad Request
    });

    it('should publish successfully after adding ticket type (200)', async () => {
      // Add Ticket Type
      await request(app)
        .post(`/api/v1/events/${eventId}/ticket-types`)
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
          eventId,
          name: 'Regular',
          price: 100,
          stockTotal: 10,
        })
        .expect(201);

      const res = await request(app)
        .patch(`/api/v1/events/${eventId}/publish`)
        .set('Authorization', `Bearer ${organizerToken}`)
        .expect(200);

      expect(res.body.data.status).toBe(EventStatus.PUBLISHED);
    });

    it('should fail if not owner (403)', async () => {
      // Create another organizer
      await request(app).post('/api/v1/auth/register').send({
        name: 'Org 2', email: 'org2@test.com', password: 'Password123', role: Role.ORGANIZER,
      });
      await testApp.prisma.user.updateMany({ data: { isEmailVerified: true } });
    await testApp.prisma.user.updateMany({
      where: { email: { contains: 'org' } },
      data: { role: Role.ORGANIZER },
    });
      const org2Login = await request(app).post('/api/v1/auth/login').send({ email: 'org2@test.com', password: 'Password123' });
      const token2 = org2Login.body.data.accessToken;

      await request(app)
        .patch(`/api/v1/events/${eventId}/publish`)
        .set('Authorization', `Bearer ${token2}`)
        .expect(403);
    });
  });

  describe('/api/v1/events (GET)', () => {
    beforeEach(async () => {
      // Create and publish an event
      const res = await request(app)
        .post('/api/v1/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
          title: 'Public Event',
          description: 'Desc',
          startDate: new Date(Date.now() + 86400000).toISOString(),
          endDate: new Date(Date.now() + 172800000).toISOString(),
          categoryId,
          venueId,
        });
      const eventId = res.body.data.id;

      await request(app).post(`/api/v1/events/${eventId}/ticket-types`).set('Authorization', `Bearer ${organizerToken}`).send({
        eventId, name: 'Reg', price: 10, stockTotal: 100,
      });

      await request(app).patch(`/api/v1/events/${eventId}/publish`).set('Authorization', `Bearer ${organizerToken}`);
    });

    it('should return paginated published events (200)', async () => {
      const res = await request(app)
        .get('/api/v1/events')
        .expect(200);

      expect(res.body.data.data).toBeInstanceOf(Array);
      expect(res.body.data.data.length).toBeGreaterThan(0);
      expect(res.body.data.data[0].status).toBe(EventStatus.PUBLISHED);
      expect(res.body.data.meta).toBeDefined();
    });

    it('should filter by title', async () => {
      const res = await request(app)
        .get('/api/v1/events?search=Public')
        .expect(200);
      
      expect(res.body.data.data.length).toBe(1);

      const res2 = await request(app)
        .get('/api/v1/events?search=NotFoundString')
        .expect(200);
      
      expect(res2.body.data.data.length).toBe(0);
    });
  });
});
