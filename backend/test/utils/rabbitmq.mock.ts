export const createRabbitMQMock = () => ({
  publishOrderCreated: jest.fn(),
  publishOrderExpired: jest.fn(),
  publishOrderCancelled: jest.fn(),
  publishPaymentCompleted: jest.fn(),
  publishGenerateTicket: jest.fn(),
  publishTicketCheckedIn: jest.fn(),
  publishSendEmail: jest.fn(),
  publishUpdateDashboard: jest.fn(),
});
