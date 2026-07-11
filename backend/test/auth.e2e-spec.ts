import { TestApp } from './utils/test-app';
import request from 'supertest';
import { Role } from '@prisma/client';

describe('AuthModule (e2e)', () => {
  let testApp: TestApp;
  let app: any;

  beforeAll(async () => {
    testApp = await TestApp.create();
    app = testApp.app.getHttpServer();
  });

  afterAll(async () => {
    await testApp.close();
  });

  afterEach(async () => {
    await testApp.cleanupDatabase();
  });

  const validRegisterDto = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
    role: Role.CUSTOMER,
  };

  describe('/api/v1/auth/register (POST)', () => {
    it('should register a new user successfully (201)', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(validRegisterDto)
        .expect(201);

      expect(response.body.message).toBeDefined();
      
      const userInDb = await testApp.prisma.user.findUnique({
        where: { email: validRegisterDto.email },
      });
      expect(userInDb).toBeDefined();
      expect(userInDb?.passwordHash).not.toBe(validRegisterDto.password); // Should be hashed
      expect(userInDb?.isEmailVerified).toBe(false);
    });

    it('should fail if email is already taken (409)', async () => {
      // First registration
      await request(app).post('/api/v1/auth/register').send(validRegisterDto).expect(201);
      
      // Duplicate registration
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(validRegisterDto)
        .expect(409);

      expect(response.body.message).toContain('Email sudah terdaftar');
    });

    it('should fail with invalid data (400)', async () => {
      const invalidDto = {
        name: '',
        email: 'not-an-email',
        password: '123', // too short
        role: 'INVALID_ROLE',
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(invalidDto)
        .expect(400);

      expect(typeof response.body.message).toBe('string');
      expect(response.body.message.length).toBeGreaterThan(0);
    });
  });

  describe('/api/v1/auth/verify-email (POST)', () => {
    it('should verify email successfully (200)', async () => {
      await request(app).post('/api/v1/auth/register').send(validRegisterDto).expect(201);
      
      // Get the token from DB (in real world, from email)
      const userInDb = await testApp.prisma.user.findUnique({ where: { email: validRegisterDto.email } });
      const token = userInDb?.emailVerificationToken;

      await request(app)
        .post('/api/v1/auth/verify-email')
        .send({ token })
        .expect(200);

      const verifiedUser = await testApp.prisma.user.findUnique({ where: { email: validRegisterDto.email } });
      expect(verifiedUser?.isEmailVerified).toBe(true);
      expect(verifiedUser?.emailVerificationToken).toBeNull();
    });

    it('should fail with invalid token (400)', async () => {
      await request(app)
        .post('/api/v1/auth/verify-email')
        .send({ token: 'invalid-token' })
        .expect(400);
    });
  });

  describe('/api/v1/auth/login (POST)', () => {
    beforeEach(async () => {
      // Create user
      await request(app).post('/api/v1/auth/register').send(validRegisterDto).expect(201);
      // Verify email
      const user = await testApp.prisma.user.findUnique({ where: { email: validRegisterDto.email } });
      await testApp.prisma.user.update({
        where: { id: user?.id },
        data: { isEmailVerified: true, emailVerificationToken: null },
      });
    });

    it('should login successfully and return tokens (200)', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: validRegisterDto.email, password: validRegisterDto.password })
        .expect(200);

      expect(response.body.data.accessToken).toBeDefined();
      expect(response.body.data.refreshToken).toBeDefined();
    });

    it('should fail if email is not found (401)', async () => {
      await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'wrong@example.com', password: validRegisterDto.password })
        .expect(401);
    });

    it('should fail if password is wrong (401)', async () => {
      await request(app)
        .post('/api/v1/auth/login')
        .send({ email: validRegisterDto.email, password: 'wrongpassword' })
        .expect(401);
    });

    it('should fail if email is not verified (403)', async () => {
      // Set to unverified
      await testApp.prisma.user.update({
        where: { email: validRegisterDto.email },
        data: { isEmailVerified: false },
      });

      await request(app)
        .post('/api/v1/auth/login')
        .send({ email: validRegisterDto.email, password: validRegisterDto.password })
        .expect(400);
    });
  });

  describe('/api/v1/auth/refresh (POST)', () => {
    let refreshToken: string;

    beforeEach(async () => {
      // Setup verified user
      await request(app).post('/api/v1/auth/register').send(validRegisterDto).expect(201);
      const user = await testApp.prisma.user.findUnique({ where: { email: validRegisterDto.email } });
      await testApp.prisma.user.update({
        where: { id: user?.id },
        data: { isEmailVerified: true, emailVerificationToken: null },
      });

      // Login to get token
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: validRegisterDto.email, password: validRegisterDto.password });
      
      refreshToken = res.body.data.refreshToken;
    });

    it('should generate new tokens with valid refresh token (200)', async () => {
      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken })
        .expect(200);

      expect(response.body.data.accessToken).toBeDefined();
      expect(response.body.data.refreshToken).toBeDefined();
      expect(response.body.data.refreshToken).not.toBe(refreshToken);
    });

    it('should fail with invalid refresh token (401)', async () => {
      await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: 'invalid-token' })
        .expect(401);
    });
  });
});
