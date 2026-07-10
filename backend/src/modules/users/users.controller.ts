import {
  Controller,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { ListUsersDto } from './dto/list-users.dto';
import { Auth } from '../../common/decorators/auth.decorator';
import { Role } from '@prisma/client';
import { UpdateProfileCommand } from './commands/update-profile/update-profile.command';
import { UpdateRoleCommand } from './commands/update-role/update-role.command';
import { DeleteUserCommand } from './commands/delete-user/delete-user.command';
import { GetProfileQuery } from './queries/get-profile/get-profile.query';
import { GetUserQuery } from './queries/get-user/get-user.query';
import { ListUsersQuery } from './queries/list-users/list-users.query';

@ApiTags('Users')
@Controller('api/v1/users')
export class UsersController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('me')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER, Role.CUSTOMER)
  @ApiOperation({ summary: 'Dapatkan profil user saat ini' })
  @ApiResponse({
    status: 200,
    description: 'Profil dikembalikan tanpa hash password.',
  })
  getProfile(@Req() req: any) {
    return this.queryBus.execute(new GetProfileQuery(req.user.id));
  }

  @Patch('me')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN, Role.ORGANIZER, Role.CUSTOMER)
  @ApiOperation({ summary: 'Update profil user saat ini' })
  @ApiResponse({ status: 200, description: 'Profil berhasil diperbarui.' })
  updateProfile(@Body() updateProfileDto: UpdateProfileDto, @Req() req: any) {
    return this.commandBus.execute(
      new UpdateProfileCommand(req.user.id, updateProfileDto),
    );
  }

  @Get()
  @Auth(Role.SUPER_ADMIN, Role.ADMIN)
  @ApiOperation({ summary: 'List semua user (Admin)' })
  @ApiResponse({ status: 200, description: 'Daftar user dan meta paginasi.' })
  listUsers(@Query() query: ListUsersDto) {
    return this.queryBus.execute(new ListUsersQuery(query));
  }

  @Get(':id')
  @Auth(Role.SUPER_ADMIN, Role.ADMIN)
  @ApiOperation({ summary: 'Dapatkan detail user berdasarkan ID (Admin)' })
  @ApiResponse({ status: 200, description: 'Detail user dikembalikan.' })
  @ApiResponse({ status: 404, description: 'User tidak ditemukan.' })
  getUserById(@Param('id', ParseUUIDPipe) id: string) {
    return this.queryBus.execute(new GetUserQuery(id));
  }

  @Patch(':id/role')
  @Auth(Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update role user (Super Admin)' })
  @ApiResponse({ status: 200, description: 'Role berhasil diperbarui.' })
  @ApiResponse({
    status: 400,
    description: 'Tidak bisa update role diri sendiri.',
  })
  updateUserRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateRoleDto: UpdateRoleDto,
    @Req() req: any,
  ) {
    return this.commandBus.execute(
      new UpdateRoleCommand(id, req.user.id, updateRoleDto),
    );
  }

  @Delete(':id')
  @Auth(Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Hapus (soft delete) user (Super Admin)' })
  @ApiResponse({ status: 200, description: 'User berhasil dihapus.' })
  @ApiResponse({
    status: 400,
    description: 'Tidak bisa menghapus diri sendiri.',
  })
  deleteUser(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    return this.commandBus.execute(new DeleteUserCommand(id, req.user.id));
  }
}
