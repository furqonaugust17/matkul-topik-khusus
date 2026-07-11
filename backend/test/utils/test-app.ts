import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as crypto from 'crypto';
import { Redis } from 'ioredis';
import { APP_GUARD } from '@nestjs/core';
import { AppModule } from '../../src/app.module';
import { PrismaService } from '../../src/prisma/prisma.service';
import { RedisService } from '../../src/modules/redis/redis.service';
import { RabbitMQProducerService } from '../../src/modules/rabbitmq/rabbitmq-producer.service';
import { createRedisMock } from './redis.mock';
import { createRabbitMQMock } from './rabbitmq.mock';
import { ConfigService } from '@nestjs/config';

export class TestApp {
  public app: INestApplication;
  public prisma: PrismaService;

  static async create(): Promise<TestApp> {
    const schemaId = `test_${crypto.randomUUID().replace(/-/g, '_')}`;
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(RabbitMQProducerService)
      .useValue(createRabbitMQMock())
      .overrideProvider(APP_GUARD)
      .useValue({ canActivate: () => true })
      .compile();

    const app = moduleFixture.createNestApplication();
    
    // Enable validation pipe globally as in main.ts
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );

    await app.init();

    const testApp = new TestApp();
    testApp.app = app;
    testApp.prisma = app.get(PrismaService);
    
    return testApp;
  }

  async close() {
    await this.app.close();
  }

  async cleanupDatabase() {
    // Delete all tables data without dropping tables
    const schema = process.env.DATABASE_URL?.split('schema=')[1] || 'public';
    const tableNames = await this.prisma.$queryRawUnsafe<
      Array<{ tablename: string }>
    >(`SELECT tablename FROM pg_tables WHERE schemaname='${schema}'`);

    for (const { tablename } of tableNames) {
      if (tablename !== '_prisma_migrations') {
        try {
          await this.prisma.$executeRawUnsafe(
            `TRUNCATE TABLE "${tablename}" CASCADE;`,
          );
        } catch (error) {
          console.log(`Failed to truncate ${tablename}`, error);
        }
      }
    }
    
    // Clear Redis so rate limits and caches are reset
    try {
      const redis = new Redis({
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      });
      await redis.flushall();
      await redis.quit();
    } catch (err) {
      console.log('Failed to flush redis', err);
    }
  }
}
