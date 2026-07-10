import { SimulatePaymentDto } from '../../dto/simulate-payment.dto';

export class SimulatePaymentCommand {
  constructor(
    public readonly orderId: string,
    public readonly userId: string,
    public readonly dto: SimulatePaymentDto,
  ) {}
}
