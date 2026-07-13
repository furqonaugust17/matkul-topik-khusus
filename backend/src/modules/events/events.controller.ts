import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { SearchEventsDto } from './dto/search-events.dto';
import { GetMyEventsDto } from './dto/get-my-events.dto';
import { Auth } from '../../common/decorators/auth.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';

@ApiTags('Events')
@Controller('api/v1/events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER)
  @ApiOperation({ summary: 'Create a new event' })
  @ApiResponse({ status: 201, description: 'Event successfully created' })
  create(
    @Body() createEventDto: CreateEventDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.eventsService.createEvent(createEventDto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Search and list published events (public)' })
  @ApiResponse({
    status: 200,
    description: 'Returns paginated list of published events',
  })
  findAll(@Query() query: SearchEventsDto) {
    return this.eventsService.searchEvents(query);
  }

  @Get('my-events')
  @Auth(Role.ORGANIZER)
  @ApiOperation({ summary: 'Get organizer own events' })
  @ApiResponse({
    status: 200,
    description: 'Returns paginated list of own events',
  })
  findMyEvents(
    @Query() query: GetMyEventsDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.eventsService.getMyEvents(query, userId);
  }

  @Get('admin/list')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN)
  @ApiOperation({ summary: 'Get all events for admin' })
  @ApiResponse({
    status: 200,
    description: 'Returns paginated list of all events',
  })
  findAdminEvents(@Query() query: SearchEventsDto) {
    return this.eventsService.getAdminEvents(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get event details (public)' })
  @ApiResponse({ status: 200, description: 'Returns event details' })
  @ApiResponse({ status: 404, description: 'Event not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.getEventById(id);
  }

  @Patch(':id')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER)
  @ApiOperation({ summary: 'Update event details' })
  @ApiResponse({ status: 200, description: 'Event successfully updated' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateEventDto: UpdateEventDto,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: Role,
  ) {
    return this.eventsService.updateEvent(id, updateEventDto, userId, userRole);
  }

  @Patch(':id/publish')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER)
  @ApiOperation({ summary: 'Publish an event' })
  @ApiResponse({ status: 200, description: 'Event successfully published' })
  publish(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: Role,
  ) {
    return this.eventsService.publishEvent(id, userId, userRole);
  }

  @Patch(':id/cancel')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER)
  @ApiOperation({ summary: 'Cancel an event' })
  @ApiResponse({ status: 200, description: 'Event successfully cancelled' })
  cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: Role,
  ) {
    return this.eventsService.cancelEvent(id, userId, userRole);
  }

  @Delete(':id')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER)
  @ApiOperation({ summary: 'Soft delete an event' })
  @ApiResponse({ status: 200, description: 'Event successfully deleted' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: Role,
  ) {
    return this.eventsService.deleteEvent(id, userId, userRole);
  }
}
