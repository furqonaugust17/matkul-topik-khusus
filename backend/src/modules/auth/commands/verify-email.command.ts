import { VerifyEmailDto } from '../dto/verify-email.dto';

export class VerifyEmailCommand {
  constructor(public readonly dto: VerifyEmailDto) {}
}
