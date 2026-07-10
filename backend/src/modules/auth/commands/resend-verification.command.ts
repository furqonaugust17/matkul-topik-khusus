import { ResendVerificationDto } from '../dto/resend-verification.dto';

export class ResendVerificationCommand {
  constructor(public readonly dto: ResendVerificationDto) {}
}
