jest.mock('dotenv', () => ({ config: jest.fn() }));

const originalEnv = process.env;

const validProductionEnv = () => ({
  ...originalEnv,
  NODE_ENV: 'production',
  JWT_ACCESS_SECRET: 'access-secret-that-is-longer-than-thirty-two-characters',
  JWT_REFRESH_SECRET: 'refresh-secret-that-is-longer-than-thirty-two-characters',
  MONGODB_URI: 'mongodb+srv://campuspulse:password@cluster.example.mongodb.net/app',
  CLIENT_URL: 'https://campuspulse.example.com/production',
  MAIN_ADMIN_PASSWORD: 'production-admin-password-that-is-long-enough',
});

afterEach(() => {
  process.env = originalEnv;
  jest.resetModules();
});

describe('production environment validation', () => {
  it('rejects a missing JWT access secret', () => {
    const productionEnv = validProductionEnv();
    delete productionEnv.JWT_ACCESS_SECRET;
    process.env = productionEnv;

    expect(() => require('../config/env')).toThrow(/JWT_ACCESS_SECRET is missing/);
  });

  it('rejects a known default JWT secret', () => {
    process.env = {
      ...validProductionEnv(),
      JWT_ACCESS_SECRET: 'change-me-run-openssl-rand-hex-32',
    };

    expect(() => require('../config/env')).toThrow(/JWT_ACCESS_SECRET uses a known default or placeholder/);
  });
});
