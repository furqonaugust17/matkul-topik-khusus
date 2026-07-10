import { Global, Module } from '@nestjs/common';
import { RabbitMQModule as GoLevelUpRabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RabbitMQProducerService } from './rabbitmq-producer.service';
import { DashboardUpdateConsumer } from './consumers/dashboard-update.consumer';

@Global()
@Module({
  imports: [
    GoLevelUpRabbitMQModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        exchanges: [
          {
            name: 'eventhub.exchange',
            type: 'topic',
          },
          {
            name: 'eventhub.dlx',
            type: 'direct',
          },
        ],
        uri: configService.get<string>(
          'RABBITMQ_URL',
          'amqp://guest:guest@localhost:5672',
        ),
        connectionInitOptions: { wait: false },
      }),
    }),
  ],
  providers: [RabbitMQProducerService, DashboardUpdateConsumer],
  exports: [GoLevelUpRabbitMQModule, RabbitMQProducerService],
})
export class RabbitmqModule {}
