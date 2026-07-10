export class TicketCheckedInEvent {
  constructor(
    public readonly ticketId: string,
    public readonly eventId: string,
  ) {}
}
