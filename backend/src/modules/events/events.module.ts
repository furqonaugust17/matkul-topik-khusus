import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { CreateEventHandler } from './commands/create-event/create-event.handler';
import { UpdateEventHandler } from './commands/update-event/update-event.handler';
import { PublishEventHandler } from './commands/publish-event/publish-event.handler';
import { CancelEventHandler } from './commands/cancel-event/cancel-event.handler';
import { DeleteEventHandler } from './commands/delete-event/delete-event.handler';
import { SearchEventsHandler } from './queries/search-events/search-events.handler';
import { GetEventHandler } from './queries/get-event/get-event.handler';
import { GetMyEventsHandler } from './queries/get-my-events/get-my-events.handler';
import { AdminEventsHandler } from './queries/admin-events/admin-events.handler';

const CommandHandlers = [
  CreateEventHandler,
  UpdateEventHandler,
  PublishEventHandler,
  CancelEventHandler,
  DeleteEventHandler,
];

const QueryHandlers = [
  SearchEventsHandler,
  GetEventHandler,
  GetMyEventsHandler,
  AdminEventsHandler,
];

@Module({
  imports: [CqrsModule, PrismaModule],
  controllers: [EventsController],
  providers: [EventsService, ...CommandHandlers, ...QueryHandlers],
})
export class EventsModule {}
