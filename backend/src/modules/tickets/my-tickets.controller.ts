import {
  Controller,
  Get,
  Param,
  Query,
  ParseUUIDPipe,
  Res,
} from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import type { Response } from 'express';

@ApiTags('Tickets')
@Controller('api/v1/tickets')
export class MyTicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get('my-tickets')
  @Auth(Role.CUSTOMER)
  @ApiOperation({
    summary: 'Get all tickets belonging to the current customer',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns paginated list of tickets',
  })
  async getMyTickets(
    @CurrentUser('id') userId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('eventId') eventId?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    return this.ticketsService.getMyTickets(userId, pageNum, limitNum, eventId);
  }

  @Get(':ticketId/qr')
  @Auth(Role.CUSTOMER)
  @ApiOperation({ summary: 'Get ticket QR code image' })
  @ApiResponse({ status: 200, description: 'Returns PNG image of the QR code' })
  @ApiResponse({ status: 404, description: 'Ticket not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getTicketQr(
    @Param('ticketId', ParseUUIDPipe) ticketId: string,
    @CurrentUser('id') userId: string,
    @Res() res: Response,
  ) {
    const buffer = await this.ticketsService.getTicketQr(userId, ticketId);
    res.set('Content-Type', 'image/png');
    res.send(buffer);
  }
}
