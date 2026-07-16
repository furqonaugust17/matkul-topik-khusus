import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';
import * as crypto from 'crypto';
import { resolve } from 'path';

const testSchema = 'test_' + crypto.randomUUID().replace(/-/g, '_'); // Unique schema for isolated test runs
const testDatabaseUrl = `postgresql://eventhub_user:eventhub_password@localhost:5432/eventhub_db?schema=${testSchema}&connection_limit=200`;

process.env.DATABASE_URL = testDatabaseUrl;
process.env.JWT_ACCESS_SECRET = 'test-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
process.env.REDIS_HOST = 'localhost';
process.env.REDIS_PORT = '6379';
process.env.RABBITMQ_URL = 'amqp://guest:guest@localhost:5672';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: testDatabaseUrl,
    },
  },
});

beforeAll(async () => {
  // Run Prisma db push to sync the schema to the test schema
  execSync('npx prisma db push --skip-generate', {
    env: { ...process.env, DATABASE_URL: testDatabaseUrl },
    cwd: resolve(__dirname, '../'),
    stdio: 'ignore', // 'inherit' to see logs
  });
});

afterAll(async () => {
  // Clean up test schema
  await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${testSchema}" CASCADE;`);
  await prisma.$disconnect();
});
