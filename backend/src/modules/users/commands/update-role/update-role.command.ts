import { UpdateRoleDto } from '../../dto/update-role.dto';

export class UpdateRoleCommand {
  constructor(
    public readonly targetUserId: string,
    public readonly currentUserId: string,
    public readonly dto: UpdateRoleDto,
  ) {}
}
