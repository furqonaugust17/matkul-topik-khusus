import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TicketsService } from './tickets.service';
import { TicketsController } from './tickets.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { CreateTicketTypeHandler } from './commands/create-ticket-type/create-ticket-type.handler';
import { UpdateTicketTypeHandler } from './commands/update-ticket-type/update-ticket-type.handler';
import { DeleteTicketTypeHandler } from './commands/delete-ticket-type/delete-ticket-type.handler';
import { GetTicketTypesHandler } from './queries/get-ticket-types/get-ticket-types.handler';
import { TicketCheckedInHandler } from './events/ticket-checked-in.handler';
import { QrTokenService } from './qr-token.service';
import { GenerateTicketConsumer } from './consumers/generate-ticket.consumer';
import { MyTicketsController } from './my-tickets.controller';
import { CheckInController } from './check-in.controller';
import { CheckInTicketHandler } from './commands/check-in-ticket/check-in-ticket.handler';
import { ValidateTicketHandler } from './queries/validate-ticket/validate-ticket.handler';
import { GetCheckInStatsHandler } from './queries/get-check-in-stats/get-check-in-stats.handler';

const CommandHandlers = [
  CreateTicketTypeHandler,
  UpdateTicketTypeHandler,
  DeleteTicketTypeHandler,
  CheckInTicketHandler,
];

const QueryHandlers = [
  GetTicketTypesHandler,
  ValidateTicketHandler,
  GetCheckInStatsHandler,
];

const EventHandlers = [
  TicketCheckedInHandler,
];

@Module({
  imports: [CqrsModule, PrismaModule],
  controllers: [TicketsController, MyTicketsController, CheckInController],
  providers: [
    TicketsService,
    QrTokenService,
    GenerateTicketConsumer,
    ...CommandHandlers,
    ...QueryHandlers,
    ...EventHandlers,
  ],
})
export class TicketsModule {}
