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
import { VenuesService } from './venues.service';
import { CreateVenueDto } from './dto/create-venue.dto';
import { UpdateVenueDto } from './dto/update-venue.dto';
import { GetVenuesDto } from './dto/get-venues.dto';
import { Auth } from '../../common/decorators/auth.decorator';
import { Role } from '@prisma/client';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Venues')
@Controller('api/v1/venues')
export class VenuesController {
  constructor(private readonly venuesService: VenuesService) {}

  @Post()
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER)
  @ApiOperation({ summary: 'Create a new venue' })
  @ApiResponse({ status: 201, description: 'Venue successfully created' })
  create(@Body() createVenueDto: CreateVenueDto) {
    return this.venuesService.createVenue(createVenueDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all venues (public)' })
  @ApiResponse({ status: 200, description: 'Returns list of venues' })
  findAll(@Query() query: GetVenuesDto) {
    return this.venuesService.getVenues(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get venue by ID (public)' })
  @ApiResponse({ status: 200, description: 'Returns venue details' })
  @ApiResponse({ status: 404, description: 'Venue not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.venuesService.getVenueById(id);
  }

  @Patch(':id')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER)
  @ApiOperation({ summary: 'Update venue' })
  @ApiResponse({ status: 200, description: 'Venue successfully updated' })
  @ApiResponse({ status: 404, description: 'Venue not found' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateVenueDto: UpdateVenueDto,
  ) {
    return this.venuesService.updateVenue(id, updateVenueDto);
  }

  @Delete(':id')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN)
  @ApiOperation({ summary: 'Delete venue' })
  @ApiResponse({ status: 200, description: 'Venue successfully deleted' })
  @ApiResponse({ status: 404, description: 'Venue not found' })
  @ApiResponse({
    status: 409,
    description: 'Venue is still being used by events',
  })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.venuesService.deleteVenue(id);
  }
}
