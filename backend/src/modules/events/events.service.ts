import { Injectable } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { SearchEventsDto } from './dto/search-events.dto';
import { GetMyEventsDto } from './dto/get-my-events.dto';
import { CreateEventCommand } from './commands/create-event/create-event.command';
import { UpdateEventCommand } from './commands/update-event/update-event.command';
import { PublishEventCommand } from './commands/publish-event/publish-event.command';
import { CancelEventCommand } from './commands/cancel-event/cancel-event.command';
import { DeleteEventCommand } from './commands/delete-event/delete-event.command';
import { SearchEventsQuery } from './queries/search-events/search-events.query';
import { GetEventQuery } from './queries/get-event/get-event.query';
import { GetMyEventsQuery } from './queries/get-my-events/get-my-events.query';
import { AdminEventsQuery } from './queries/admin-events/admin-events.query';
import { Role } from '@prisma/client';

@Injectable()
export class EventsService {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  createEvent(dto: CreateEventDto, userId: string) {
    return this.commandBus.execute(new CreateEventCommand(dto, userId));
  }

  updateEvent(id: string, dto: UpdateEventDto, userId: string, userRole: Role) {
    return this.commandBus.execute(
      new UpdateEventCommand(id, dto, userId, userRole),
    );
  }

  publishEvent(id: string, userId: string, userRole: Role) {
    return this.commandBus.execute(
      new PublishEventCommand(id, userId, userRole),
    );
  }

  cancelEvent(id: string, userId: string, userRole: Role) {
    return this.commandBus.execute(
      new CancelEventCommand(id, userId, userRole),
    );
  }

  deleteEvent(id: string, userId: string, userRole: Role) {
    return this.commandBus.execute(
      new DeleteEventCommand(id, userId, userRole),
    );
  }

  searchEvents(dto: SearchEventsDto) {
    return this.queryBus.execute(new SearchEventsQuery(dto));
  }

  getEventById(id: string) {
    return this.queryBus.execute(new GetEventQuery(id));
  }

  getMyEvents(dto: GetMyEventsDto, userId: string) {
    return this.queryBus.execute(new GetMyEventsQuery(dto, userId));
  }

  getAdminEvents(dto: SearchEventsDto) {
    return this.queryBus.execute(new AdminEventsQuery(dto));
  }
}
