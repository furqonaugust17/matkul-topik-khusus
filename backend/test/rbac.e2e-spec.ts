import { TestApp } from './utils/test-app';
import request from 'supertest';
import { Role } from '@prisma/client';

describe('RBAC (e2e)', () => {
  let testApp: TestApp;
  let app: any;
  let organizerToken: string;
  let customerToken: string;

  beforeAll(async () => {
    testApp = await TestApp.create();
    app = testApp.app.getHttpServer();

    await testApp.cleanupDatabase();

    // Setup Organizer
    await request(app).post('/api/v1/auth/register').send({
      name: 'RBAC Org', email: 'rbacorg@test.com', password: 'Password123', role: Role.ORGANIZER,
    });
    await testApp.prisma.user.updateMany({ data: { isEmailVerified: true } });
    await testApp.prisma.user.updateMany({
      where: { email: { contains: 'org' } },
      data: { role: Role.ORGANIZER },
    });
    const orgLogin = await request(app).post('/api/v1/auth/login').send({ email: 'rbacorg@test.com', password: 'Password123' });
    organizerToken = orgLogin.body.data.accessToken;

    // Setup Customer
    await request(app).post('/api/v1/auth/register').send({
      name: 'RBAC Cust', email: 'rbaccust@test.com', password: 'Password123', role: Role.CUSTOMER,
    });
    await testApp.prisma.user.updateMany({ data: { isEmailVerified: true } });
    await testApp.prisma.user.updateMany({
      where: { email: { contains: 'org' } },
      data: { role: Role.ORGANIZER },
    });
    const custLogin = await request(app).post('/api/v1/auth/login').send({ email: 'rbaccust@test.com', password: 'Password123' });
    customerToken = custLogin.body.data.accessToken;
  });

  afterAll(async () => {
    await testApp.close();
  });

  describe('Customer trying to access Admin/Organizer endpoints (403)', () => {
    it('should fail to access /events (POST)', async () => {
      await request(app)
        .post('/api/v1/events')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ title: 'Test', description: 'Desc' })
        .expect(403);
    });

    it('should fail to access /events/:id/ticket-types (POST)', async () => {
      await request(app)
        .post('/api/v1/events/123e4567-e89b-12d3-a456-426614174000/ticket-types')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ name: 'VIP', price: 100, stockTotal: 10 })
        .expect(403);
    });

    it('should fail to access /users (GET) - Admin only', async () => {
      await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(403);
    });
  });

  describe('Organizer trying to access Customer endpoints (403)', () => {
    it('should fail to access /orders/checkout (POST)', async () => {
      await request(app)
        .post('/api/v1/orders/checkout')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({ items: [] })
        .expect(403); // Assuming checkout is Customer only
    });
  });

  describe('Unauthenticated access (401)', () => {
    it('should fail to access protected endpoint', async () => {
      await request(app)
        .get('/api/v1/users/profile')
        .expect(401);
    });
  });
});
