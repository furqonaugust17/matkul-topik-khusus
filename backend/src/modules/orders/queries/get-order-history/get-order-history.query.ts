import { GetOrderHistoryDto } from '../../dto/get-order-history.dto';

export class GetOrderHistoryQuery {
  constructor(
    public readonly userId: string,
    public readonly dto: GetOrderHistoryDto,
  ) {}
}
