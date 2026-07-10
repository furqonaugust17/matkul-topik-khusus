import { SimulateWebhookDto } from '../../dto/simulate-webhook.dto';

export class SimulateWebhookCommand {
  constructor(public readonly dto: SimulateWebhookDto) {}
}
