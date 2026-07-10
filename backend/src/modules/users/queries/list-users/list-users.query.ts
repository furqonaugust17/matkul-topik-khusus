import { ListUsersDto } from '../../dto/list-users.dto';

export class ListUsersQuery {
  constructor(public readonly dto: ListUsersDto) {}
}
