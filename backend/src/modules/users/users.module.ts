import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { UsersController } from './users.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { UpdateProfileHandler } from './commands/update-profile/update-profile.handler';
import { UpdateRoleHandler } from './commands/update-role/update-role.handler';
import { DeleteUserHandler } from './commands/delete-user/delete-user.handler';
import { GetProfileHandler } from './queries/get-profile/get-profile.handler';
import { GetUserHandler } from './queries/get-user/get-user.handler';
import { ListUsersHandler } from './queries/list-users/list-users.handler';

const CommandHandlers = [
  UpdateProfileHandler,
  UpdateRoleHandler,
  DeleteUserHandler,
];

const QueryHandlers = [
  GetProfileHandler,
  GetUserHandler,
  ListUsersHandler,
];

@Module({
  imports: [CqrsModule, PrismaModule],
  controllers: [UsersController],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
  ],
})
export class UsersModule {}
