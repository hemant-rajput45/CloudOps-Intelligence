import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';

describe('MongoDB connection module', () => {
  it('rejects a missing connection string without attempting a connection', async () => {
    await assert.rejects(connectDatabase(''), /MONGO_URI is required/);
  });

  it('supports safe disconnect when no connection is open', async () => {
    await disconnectDatabase();
    assert.equal(mongoose.connection.readyState, 0);
  });
});
