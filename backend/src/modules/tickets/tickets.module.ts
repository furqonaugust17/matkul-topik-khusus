import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TicketsService } from './tickets.service';
import { TicketsController } from './tickets.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { CreateTicketTypeHandler } from './commands/create-ticket-type/create-ticket-type.handler';
import { UpdateTicketTypeHandler } from './commands/update-ticket-type/update-ticket-type.handler';
import { DeleteTicketTypeHandler } from './commands/delete-ticket-type/delete-ticket-type.handler';
import { GetTicketTypesHandler } from './queries/get-ticket-types/get-ticket-types.handler';

const CommandHandlers = [
  CreateTicketTypeHandler,
  UpdateTicketTypeHandler,
  DeleteTicketTypeHandler,
];

const QueryHandlers = [
  GetTicketTypesHandler,
];

@Module({
  imports: [CqrsModule, PrismaModule],
  controllers: [TicketsController],
  providers: [
    TicketsService,
    ...CommandHandlers,
    ...QueryHandlers,
  ],
})
export class TicketsModule {}
