export const createRedisMock = () => ({
  storeRefreshToken: jest.fn(),
  validateRefreshToken: jest.fn(),
  invalidateRefreshToken: jest.fn(),
  invalidateAllRefreshTokens: jest.fn(),
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
  delByPattern: jest.fn(),
});
