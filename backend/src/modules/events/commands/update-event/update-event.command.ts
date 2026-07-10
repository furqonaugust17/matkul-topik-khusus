import { UpdateEventDto } from '../../dto/update-event.dto';
import { Role } from '@prisma/client';

export class UpdateEventCommand {
  constructor(
    public readonly id: string,
    public readonly dto: UpdateEventDto,
    public readonly userId: string,
    public readonly userRole: Role,
  ) {}
}
