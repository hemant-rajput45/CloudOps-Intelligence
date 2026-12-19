import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';
import { errorHandler } from '../src/middleware/errorHandler.js';

describe('HTTP API', () => {
  it('serves the health endpoint', async () => {
    const response = await request(app).get('/api/health');
    assert.equal(response.status, 200);
    assert.equal(response.body.status, 'ok');
  });

  it('serves API metadata', async () => {
    const response = await request(app).get('/api/v1');
    assert.equal(response.status, 200);
    assert.equal(response.body.name, 'CloudOps Intelligence API');
  });

  it('rejects invalid registration requests', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({ email: 'bad', password: 'short' });
    assert.equal(response.status, 400);
    assert.equal(response.body.error, 'Invalid request');
  });

  it('requires authentication for profile and logout', async () => {
    assert.equal((await request(app).get('/api/v1/auth/me')).status, 401);
    assert.equal((await request(app).post('/api/v1/auth/logout')).status, 401);
    assert.equal((await request(app).get('/api/v1/auth/me').set('Authorization', 'Bearer invalid')).status, 401);
  });

  it('does not expose internal errors or stack traces', async () => {
    const response = await request(app).get('/not-a-route');
    assert.equal(response.status, 404);
    assert.equal('stack' in response.body, false);
  });

  it('returns a generic response for internal failures', () => {
    let responseBody;
    let responseStatus;
    errorHandler(new Error('private database detail'), {}, {
      status(code) { responseStatus = code; return this; },
      json(body) { responseBody = body; return this; }
    }, () => {});
    assert.equal(responseStatus, 500);
    assert.deepEqual(responseBody, { error: 'Internal server error' });
  });

  it('hides database validation and duplicate-key details', () => {
    const invoke = (error) => {
      let responseBody;
      let responseStatus;
      errorHandler(error, {}, {
        status(code) { responseStatus = code; return this; },
        json(body) { responseBody = body; return this; }
      }, () => {});
      return { responseStatus, responseBody };
    };

    const castError = Object.assign(new Error('Cast failed for secret-value'), { name: 'CastError' });
    assert.deepEqual(invoke(castError), { responseStatus: 400, responseBody: { error: 'Invalid resource identifier' } });
    const duplicateError = Object.assign(new Error('duplicate index secret-value'), { code: 11000 });
    assert.deepEqual(invoke(duplicateError), { responseStatus: 409, responseBody: { error: 'A record with these details already exists' } });
  });
});
