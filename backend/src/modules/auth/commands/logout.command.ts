import { LogoutDto } from '../dto/logout.dto';

export class LogoutCommand {
  constructor(
    public readonly dto: LogoutDto,
    public readonly userId: string,
  ) {}
}
