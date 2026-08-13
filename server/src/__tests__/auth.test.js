/**
 * Mock-based service tests for the auth flow. The mock User model is a
 * minimal in-memory store so the tests run without MongoDB.
 */
jest.mock('../models/User', () => {
  const store = new Map();
  const findOne = (q) => {
    const promise = Promise.resolve().then(() => {
      let u;
      if (q.email) u = Array.from(store.values()).find((x) => x.email === q.email);
      else if (q._id) u = Array.from(store.values()).find((x) => x._id === q._id);
      if (!u) return null;
      return {
        ...u,
        comparePassword: async (p) => p === u._password,
        select: () => findOne(q),
      };
    });
    promise.select = () => findOne(q);
    return promise;
  };
  return {
    findOne: jest.fn(findOne),
    create: jest.fn(async (data) => {
      const id = `u_${store.size + 1}`;
      const u = {
        _id: id,
        ...data,
        isActive: true,
        _password: data.password,
        toSafeJSON() {
          const obj = { ...this };
          delete obj.password;
          delete obj._password;
          return obj;
        },
      };
      store.set(id, u);
      return u;
    }),
    findById: jest.fn(async (id) => {
      const u = Array.from(store.values()).find((x) => x._id === id);
      if (!u) return null;
      return {
        ...u,
        comparePassword: async (p) => p === u._password,
        save: async () => u,
      };
    }),
    __store: store,
  };
});

const authService = require('../services/authService');

describe('authService.register', () => {
  test('creates a client user and returns sanitized record', async () => {
    const u = await authService.register({ name: 'Demo', email: 'demoR2@x.com', password: 'Demo@12345' });
    expect(u.role).toBe('client');
    expect(u.email).toBe('demoR2@x.com');
    expect(u.password).toBeUndefined();
  });

  test('rejects duplicate email', async () => {
    await expect(
      authService.register({ name: 'Demo', email: 'demoR2@x.com', password: 'Demo@12345' })
    ).rejects.toThrow(/already exists/);
  });
});

describe('authService.login', () => {
  test('rejects unknown user', async () => {
    await expect(
      authService.login({ email: 'nobody@x.com', password: 'whatever' })
    ).rejects.toThrow(/Invalid/);
  });

  test('rejects bad password', async () => {
    await authService.register({ name: 'LoginUser', email: 'login@x.com', password: 'GoodPass123' });
    await expect(authService.login({ email: 'login@x.com', password: 'wrong' })).rejects.toThrow(/Invalid/);
  });
});
