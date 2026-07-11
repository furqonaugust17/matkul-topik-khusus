import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  ParseUUIDPipe,
  HttpCode,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Auth } from '../../common/decorators/auth.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';
import { CheckInDto } from './dto/check-in.dto';
import { CheckInTicketCommand } from './commands/check-in-ticket/check-in-ticket.command';
import { ValidateTicketQuery } from './queries/validate-ticket/validate-ticket.query';
import { GetCheckInStatsQuery } from './queries/get-check-in-stats/get-check-in-stats.query';

@ApiTags('Ticket Check-in')
@Controller('api/v1')
export class CheckInController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('check-in')
  @HttpCode(200)
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER)
  @ApiOperation({ summary: 'Check-in a ticket using QR token' })
  @ApiResponse({
    status: 200,
    description: 'Check-in result (VALID, INVALID, ALREADY_USED)',
  })
  async checkIn(
    @Body() dto: CheckInDto,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: Role,
  ) {
    return this.commandBus.execute(
      new CheckInTicketCommand(dto.qrToken, userId, userRole),
    );
  }

  @Post('check-in/validate')
  @HttpCode(200)
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER)
  @ApiOperation({
    summary: 'Validate a ticket without checking it in (read-only)',
  })
  @ApiResponse({
    status: 200,
    description: 'Validation result (VALID, INVALID, ALREADY_USED)',
  })
  async validate(
    @Body() dto: CheckInDto,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: Role,
  ) {
    return this.queryBus.execute(
      new ValidateTicketQuery(dto.qrToken, userId, userRole),
    );
  }

  @Get('events/:eventId/check-in/stats')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER)
  @ApiOperation({ summary: 'Get check-in statistics for an event' })
  @ApiResponse({ status: 200, description: 'Returns check-in stats' })
  async getStats(
    @Param('eventId', ParseUUIDPipe) eventId: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: Role,
  ) {
    return this.queryBus.execute(
      new GetCheckInStatsQuery(eventId, userId, userRole),
    );
  }
}
