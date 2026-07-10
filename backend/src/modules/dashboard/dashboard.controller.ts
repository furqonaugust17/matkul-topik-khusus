import {
  Controller,
  Get,
  Param,
  Query,
  ParseUUIDPipe,
  Res,
} from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { GetSalesDto } from './dto/get-sales.dto';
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

@ApiTags('Dashboard')
@ApiBearerAuth()
@Controller('api/v1/dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN)
  @ApiOperation({ summary: 'Get overall dashboard summary for Admin' })
  @ApiResponse({
    status: 200,
    description: 'Returns dashboard summary metrics',
  })
  getSummary() {
    return this.dashboardService.getSummary();
  }

  @Get('organizer/summary')
  @Auth(Role.ORGANIZER)
  @ApiOperation({ summary: 'Get dashboard summary for Organizer' })
  @ApiResponse({
    status: 200,
    description: 'Returns organizer specific dashboard metrics',
  })
  getOrganizerSummary(@CurrentUser('id') userId: string) {
    return this.dashboardService.getSummary(userId);
  }

  @Get('sales/events/:eventId')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER)
  @ApiOperation({ summary: 'Get sales report for a specific event' })
  @ApiResponse({
    status: 200,
    description: 'Returns sales breakdown per ticket type',
  })
  getEventSalesReport(
    @Param('eventId', ParseUUIDPipe) eventId: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: Role,
  ) {
    const organizerId = role === Role.ORGANIZER ? userId : undefined;
    return this.dashboardService.getEventSalesReport(eventId, organizerId);
  }

  @Get('sales')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER)
  @ApiOperation({ summary: 'Get sales report grouped by period' })
  @ApiResponse({
    status: 200,
    description: 'Returns sales data grouped by specified period',
  })
  getSalesReport(
    @Query() query: GetSalesDto,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: Role,
  ) {
    const organizerId = role === Role.ORGANIZER ? userId : undefined;
    return this.dashboardService.getSalesReport(query, organizerId);
  }

  @Get('sales/export')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER)
  @ApiOperation({ summary: 'Export sales report as CSV' })
  @ApiResponse({ status: 200, description: 'Returns a CSV file stream' })
  async exportSalesReport(
    @Query() query: GetSalesDto,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: Role,
    @Res() res: Response,
  ) {
    const organizerId = role === Role.ORGANIZER ? userId : undefined;
    const csvData = await this.dashboardService.exportSalesReport(
      query,
      organizerId,
    );

    const date = new Date().toISOString().split('T')[0];
    res.header('Content-Type', 'text/csv');
    res.header(
      'Content-Disposition',
      `attachment; filename="sales-report-${date}.csv"`,
    );
    return res.send(csvData);
  }
}
