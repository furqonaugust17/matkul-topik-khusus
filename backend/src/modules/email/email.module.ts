import { Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../../prisma/prisma.module';
import { SendEmailConsumer } from './consumers/send-email.consumer';

@Module({
  imports: [ConfigModule, PrismaModule],
  providers: [EmailService, SendEmailConsumer],
  exports: [EmailService],
})
export class EmailModule {}
