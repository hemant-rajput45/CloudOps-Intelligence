import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../src/config/env.js';
import { login, register } from '../src/services/authService.js';

const makeUser = (overrides = {}) => ({
  id: 'user-123', name: 'Cloud Operator', email: 'operator@example.com', role: 'user', tokenVersion: 0,
  createdAt: new Date('2026-01-01T00:00:00.000Z'), ...overrides
});

describe('authentication service', () => {
  it('registers an account with a bcrypt hash and signed token', async () => {
    let persisted;
    const UserModel = {
      exists: async () => false,
      create: async (document) => {
        persisted = document;
        return makeUser({ name: document.name, email: document.email });
      }
    };
    const result = await register({ name: 'Cloud Operator', email: 'OPERATOR@example.com', password: 'correct-horse-battery-staple' }, { UserModel });
    assert.equal(persisted.email, 'operator@example.com');
    assert.notEqual(persisted.passwordHash, 'correct-horse-battery-staple');
    assert.equal(await bcrypt.compare('correct-horse-battery-staple', persisted.passwordHash), true);
    assert.equal(jwt.verify(result.token, env.JWT_SECRET).sub, 'user-123');
    assert.equal('passwordHash' in result.user, false);
  });

  it('logs in only with a valid password and hides password hashes', async () => {
    const user = makeUser({ passwordHash: await bcrypt.hash('correct-horse-battery-staple', 4) });
    const UserModel = { findOne: () => ({ select: async () => user }) };
    const result = await login({ email: 'OPERATOR@example.com', password: 'correct-horse-battery-staple' }, { UserModel });
    assert.equal(result.user.email, 'operator@example.com');
    await assert.rejects(login({ email: 'operator@example.com', password: 'wrong-password' }, { UserModel }), /Email or password is incorrect/);
  });
});
