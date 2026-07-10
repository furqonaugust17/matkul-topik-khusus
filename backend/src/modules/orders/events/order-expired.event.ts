export class OrderExpiredEvent {
  constructor(public readonly orderId: string) {}
}
