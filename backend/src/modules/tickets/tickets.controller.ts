import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
} from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { CreateTicketTypeDto } from './dto/create-ticket-type.dto';
import { UpdateTicketTypeDto } from './dto/update-ticket-type.dto';
import { Auth } from '../../common/decorators/auth.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';

@ApiTags('Ticket Types')
@Controller('api/v1/events/:eventId/ticket-types')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER)
  @ApiOperation({ summary: 'Create a new ticket type for an event' })
  @ApiResponse({ status: 201, description: 'Ticket type successfully created' })
  create(
    @Param('eventId', ParseUUIDPipe) eventId: string,
    @Body() createTicketTypeDto: CreateTicketTypeDto,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: Role,
  ) {
    return this.ticketsService.createTicketType(
      eventId,
      createTicketTypeDto,
      userId,
      userRole,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all ticket types for an event (public)' })
  @ApiResponse({ status: 200, description: 'Returns list of ticket types' })
  findAll(@Param('eventId', ParseUUIDPipe) eventId: string) {
    return this.ticketsService.getTicketTypes(eventId);
  }

  @Patch(':ticketTypeId')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER)
  @ApiOperation({ summary: 'Update ticket type details' })
  @ApiResponse({ status: 200, description: 'Ticket type successfully updated' })
  update(
    @Param('eventId', ParseUUIDPipe) eventId: string,
    @Param('ticketTypeId', ParseUUIDPipe) ticketTypeId: string,
    @Body() updateTicketTypeDto: UpdateTicketTypeDto,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: Role,
  ) {
    return this.ticketsService.updateTicketType(
      eventId,
      ticketTypeId,
      updateTicketTypeDto,
      userId,
      userRole,
    );
  }

  @Delete(':ticketTypeId')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER)
  @ApiOperation({ summary: 'Delete a ticket type' })
  @ApiResponse({ status: 200, description: 'Ticket type successfully deleted' })
  remove(
    @Param('eventId', ParseUUIDPipe) eventId: string,
    @Param('ticketTypeId', ParseUUIDPipe) ticketTypeId: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: Role,
  ) {
    return this.ticketsService.deleteTicketType(
      eventId,
      ticketTypeId,
      userId,
      userRole,
    );
  }
}
