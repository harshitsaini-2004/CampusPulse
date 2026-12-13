jest.mock('../models', () => ({
  User: {
    findOne: jest.fn(),
    create: jest.fn(),
  },
}));

jest.mock('../config/env', () => ({
  MAIN_ADMIN_EMAIL: 'main-admin@campuspulse.test',
  MAIN_ADMIN_PASSWORD: 'configured-test-password',
}));

const { User } = require('../models');
const ensureMainAdmin = require('../utils/ensureMainAdmin');

describe('ensureMainAdmin', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates the configured admin only when the account does not exist', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({ email: 'main-admin@campuspulse.test' });

    await ensureMainAdmin();

    expect(User.findOne).toHaveBeenCalledWith({ email: 'main-admin@campuspulse.test' });
    expect(User.create).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'main-admin@campuspulse.test',
        passwordHash: 'configured-test-password',
        role: 'admin',
      })
    );
  });

  it('does not replace the password or recreate an existing admin', async () => {
    const existingAdmin = { email: 'main-admin@campuspulse.test', passwordHash: 'existing-hash' };
    User.findOne.mockResolvedValue(existingAdmin);

    await expect(ensureMainAdmin()).resolves.toBe(existingAdmin);

    expect(existingAdmin.passwordHash).toBe('existing-hash');
    expect(User.create).not.toHaveBeenCalled();
  });
});
