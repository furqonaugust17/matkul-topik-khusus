import { Injectable } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateTicketTypeDto } from './dto/create-ticket-type.dto';
import { UpdateTicketTypeDto } from './dto/update-ticket-type.dto';
import { CreateTicketTypeCommand } from './commands/create-ticket-type/create-ticket-type.command';
import { UpdateTicketTypeCommand } from './commands/update-ticket-type/update-ticket-type.command';
import { DeleteTicketTypeCommand } from './commands/delete-ticket-type/delete-ticket-type.command';
import { GetTicketTypesQuery } from './queries/get-ticket-types/get-ticket-types.query';
import { Role } from '@prisma/client';

@Injectable()
export class TicketsService {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  createTicketType(eventId: string, dto: CreateTicketTypeDto, userId: string, userRole: Role) {
    return this.commandBus.execute(new CreateTicketTypeCommand(eventId, dto, userId, userRole));
  }

  getTicketTypes(eventId: string) {
    return this.queryBus.execute(new GetTicketTypesQuery(eventId));
  }

  updateTicketType(eventId: string, ticketTypeId: string, dto: UpdateTicketTypeDto, userId: string, userRole: Role) {
    return this.commandBus.execute(new UpdateTicketTypeCommand(eventId, ticketTypeId, dto, userId, userRole));
  }

  deleteTicketType(eventId: string, ticketTypeId: string, userId: string, userRole: Role) {
    return this.commandBus.execute(new DeleteTicketTypeCommand(eventId, ticketTypeId, userId, userRole));
  }
}
