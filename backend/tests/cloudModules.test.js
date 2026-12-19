import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import app from '../app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { env } from '../src/config/env.js';
import { User } from '../src/models/User.js';
import { InfrastructureResource } from '../src/models/InfrastructureResource.js';
import { CostRecord } from '../src/models/CostRecord.js';
import { ApplicationLog } from '../src/models/ApplicationLog.js';
import { SecurityFinding } from '../src/models/SecurityFinding.js';
import { Notification } from '../src/models/Notification.js';
import { createNotification } from '../src/services/notificationService.js';

describe('authenticated cloud modules (MongoDB integration)', () => {
  it('supports cloud CRUD, global search, access controls, and secure profile updates', async () => {
    const testDatabase = `cloudops_test_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    let member;
    let admin;

    try {
      await connectDatabase(undefined, { dbName: testDatabase });
      const passwordHash = await bcrypt.hash('Original-passphrase-45', 4);
      member = await User.create({ name: 'Module Test User', email: `module-user-${suffix}@example.test`, passwordHash, role: 'user' });
      admin = await User.create({ name: 'Module Test Admin', email: `module-admin-${suffix}@example.test`, passwordHash, role: 'admin' });
      const makeToken = (user) => jwt.sign({ sub: user.id, role: user.role, tokenVersion: user.tokenVersion }, env.JWT_SECRET, { expiresIn: '10m', algorithm: 'HS256' });
      const memberAuth = { Authorization: `Bearer ${makeToken(member)}` };
      const adminAuth = { Authorization: `Bearer ${makeToken(admin)}` };

      const infrastructure = await request(app).post('/api/v1/infrastructure').set(memberAuth).send({ name: 'api-node-01', type: 'Compute instance', provider: 'AWS', region: 'us-east-1', environment: 'staging', status: 'healthy', cpuUsage: 31, memoryUsage: 48 });
      assert.equal(infrastructure.status, 201);
      assert.equal(infrastructure.body.data.monitoringSource, 'simulated');
      const resourceId = infrastructure.body.data._id;
      assert.equal((await request(app).get('/api/v1/infrastructure?search=api-node&environment=staging').set(memberAuth)).body.data.items.length, 1);
      assert.equal((await request(app).get(`/api/v1/infrastructure/${resourceId}`).set(memberAuth)).status, 200);
      assert.equal((await request(app).get('/api/v1/infrastructure?page=0').set(memberAuth)).status, 400);
      assert.equal((await request(app).get('/api/v1/infrastructure/not-an-object-id').set(memberAuth)).status, 400);
      assert.equal((await request(app).patch(`/api/v1/infrastructure/${resourceId}`).set(memberAuth).send({ status: 'attention' })).body.data.status, 'attention');
      assert.equal((await request(app).get(`/api/v1/infrastructure/${resourceId}`).set(adminAuth)).status, 404);
      assert.equal((await request(app).patch(`/api/v1/infrastructure/${resourceId}`).set(memberAuth).send({ status: 'offline' })).body.data.status, 'offline');
      assert.equal((await request(app).patch(`/api/v1/infrastructure/${resourceId}`).set(memberAuth).send({ status: 'offline' })).body.data.status, 'offline');
      assert.equal((await request(app).delete(`/api/v1/infrastructure/${resourceId}`).set(memberAuth)).status, 204);

      const costA = await request(app).post('/api/v1/costs').set(memberAuth).send({ service: 'Compute', provider: 'AWS', amount: 120, currency: 'USD', billingDate: '2026-06-01', environment: 'production' });
      const costB = await request(app).post('/api/v1/costs').set(memberAuth).send({ service: 'Database', provider: 'AWS', amount: 80, currency: 'USD', billingDate: '2026-06-02', environment: 'production' });
      assert.equal(costA.status, 201);
      assert.equal(costB.status, 201);
      const costList = await request(app).get('/api/v1/costs?currency=USD&limit=1').set(memberAuth);
      assert.equal(costList.body.data.items.length, 1);
      assert.equal(costList.body.data.pagination.total, 2);
      assert.equal((await request(app).get(`/api/v1/costs/${costA.body.data._id}`).set(memberAuth)).status, 200);
      const costSummary = await request(app).get('/api/v1/costs/summary').set(memberAuth);
      assert.equal(costSummary.status, 200);
      assert.equal(costSummary.body.data.totals.find((item) => item._id.currency === 'USD').total, 200);
      assert.equal(costSummary.body.data.byService.length >= 2, true);
      const costId = costA.body.data._id;
      assert.equal((await request(app).patch(`/api/v1/costs/${costId}`).set(memberAuth).send({ amount: 125 })).body.data.amount, 125);
      assert.equal((await request(app).delete(`/api/v1/costs/${costId}`).set(memberAuth)).status, 204);

      const errorLog = await request(app).post('/api/v1/logs').set(memberAuth).send({ service: 'api-gateway', severity: 'error', message: 'Upstream [timeout] detected' });
      const infoLog = await request(app).post('/api/v1/logs').set(memberAuth).send({ service: 'scheduler', severity: 'info', message: 'Upstream route is ready' });
      assert.equal(errorLog.status, 201);
      assert.equal(infoLog.status, 201);
      const searchedLogs = await request(app).get('/api/v1/logs').query({ search: 'upstream', limit: 1, page: 1 }).set(memberAuth);
      assert.equal(searchedLogs.body.data.items.length, 1);
      assert.equal(searchedLogs.body.data.pagination.total, 2);
      const secondSearchPage = await request(app).get('/api/v1/logs').query({ search: 'upstream', limit: 1, page: 2 }).set(memberAuth);
      assert.equal(secondSearchPage.body.data.items.length, 1);
      const severityLogs = await request(app).get('/api/v1/logs').query({ severity: 'error' }).set(memberAuth);
      assert.equal(severityLogs.body.data.pagination.total, 1);
      const combinedFilter = await request(app).get('/api/v1/logs').query({ severity: 'error', search: 'Upstream [timeout]' }).set(memberAuth);
      assert.equal(combinedFilter.body.data.items.length, 1);
      const noMatches = await request(app).get('/api/v1/logs').query({ search: 'missing-service-event' }).set(memberAuth);
      assert.equal(noMatches.body.data.pagination.total, 0);
      assert.equal((await request(app).get(`/api/v1/logs/${errorLog.body.data._id}`).set(memberAuth)).status, 200);
      assert.equal((await request(app).get('/api/v1/logs/counts').set(memberAuth)).body.data.counts.error >= 1, true);

      const finding = await request(app).post('/api/v1/security/findings').set(adminAuth).send({ title: 'Public storage access', severity: 'high', description: 'Bucket allows public reads.', affectedResource: 'assets-prod' });
      assert.equal(finding.status, 201);
      const findingId = finding.body.data._id;
      assert.equal((await request(app).get('/api/v1/security/findings').set(adminAuth)).body.data.items.length, 1);
      assert.equal((await request(app).get(`/api/v1/security/findings/${findingId}`).set(adminAuth)).status, 200);
      assert.equal((await request(app).patch(`/api/v1/security/findings/${findingId}/status`).set(memberAuth).send({ status: 'resolved' })).status, 403);
      const updatedFinding = await request(app).patch(`/api/v1/security/findings/${findingId}/status`).set(adminAuth).send({ status: 'investigating' });
      assert.equal(updatedFinding.body.data.status, 'investigating');
      assert.equal((await request(app).patch(`/api/v1/security/findings/${findingId}/status`).set(adminAuth).send({ status: 'resolved' })).body.data.status, 'resolved');
      assert.equal((await request(app).delete(`/api/v1/security/findings/${findingId}`).set(adminAuth)).status, 204);

      assert.equal((await request(app).get('/api/v1/notifications')).status, 401);
      assert.equal((await request(app).get('/api/v1/notifications/unread-count')).status, 401);
      assert.equal((await request(app).get('/api/v1/notifications').query({ page: 0 }).set(memberAuth)).status, 400);
      const memberNotifications = await request(app).get('/api/v1/notifications').set(memberAuth);
      assert.equal(memberNotifications.status, 200);
      assert.equal(memberNotifications.body.data.items.length, 4);
      assert.equal((await request(app).get('/api/v1/notifications/unread-count').set(memberAuth)).body.data.unreadCount, 4);
      const adminNotifications = await request(app).get('/api/v1/notifications').set(adminAuth);
      assert.equal(adminNotifications.body.data.items.length, 2);
      assert.equal(adminNotifications.body.data.items.some((item) => item.title === 'Security finding resolved'), true);
      const ownedNotificationId = memberNotifications.body.data.items[0]._id;
      assert.equal((await request(app).patch(`/api/v1/notifications/${ownedNotificationId}/read`).set(adminAuth)).status, 404);
      assert.equal((await request(app).delete(`/api/v1/notifications/${ownedNotificationId}`).set(adminAuth)).status, 404);
      assert.equal((await request(app).patch(`/api/v1/notifications/${ownedNotificationId}/read`).set(memberAuth)).status, 200);
      assert.equal((await request(app).get('/api/v1/notifications/unread-count').set(memberAuth)).body.data.unreadCount, 3);
      assert.equal((await request(app).patch('/api/v1/notifications/read-all').set(memberAuth)).body.data.modifiedCount, 3);
      assert.equal((await request(app).get('/api/v1/notifications/unread-count').set(memberAuth)).body.data.unreadCount, 0);
      const dedupeData = { user: member._id, title: 'Dedupe assertion', message: 'Single event result', type: 'info', sourceModule: 'Observability', eventKey: `test-event:${suffix}` };
      const [firstEventNotification, retryEventNotification] = await Promise.all([createNotification(dedupeData), createNotification(dedupeData)]);
      assert.equal(String(firstEventNotification._id), String(retryEventNotification._id));
      assert.equal((await request(app).get('/api/v1/notifications/unread-count').set(memberAuth)).body.data.unreadCount, 1);
      assert.equal((await request(app).delete(`/api/v1/notifications/${firstEventNotification._id}`).set(memberAuth)).status, 204);
      assert.equal((await request(app).get('/api/v1/notifications/unread-count').set(memberAuth)).body.data.unreadCount, 0);

      const searchText = `Global [Needle] ${suffix}`;
      await Promise.all([
        InfrastructureResource.create({ owner: member._id, name: searchText, type: 'Search test resource', provider: 'AWS', region: 'us-east-1', environment: 'test' }),
        CostRecord.create({ owner: member._id, service: searchText, provider: 'AWS', amount: 42, currency: 'USD', billingDate: '2026-06-01', environment: 'test' }),
        ApplicationLog.create({ owner: member._id, service: 'search-test-api', severity: 'info', message: searchText }),
        SecurityFinding.create({ owner: member._id, title: searchText, severity: 'low', description: 'Member search fixture', affectedResource: 'member-test-resource' }),
        SecurityFinding.create({ owner: admin._id, title: searchText, severity: 'medium', description: 'Other account fixture', affectedResource: 'admin-test-resource' })
      ]);
      assert.equal((await request(app).get('/api/v1/search')).status, 401);
      const memberSearch = await request(app).get('/api/v1/search').query({ q: searchText }).set(memberAuth);
      assert.equal(memberSearch.status, 200);
      assert.deepEqual(new Set(memberSearch.body.data.map((item) => item.module)), new Set(['infrastructure', 'costs', 'observability', 'security']));
      assert.equal(memberSearch.body.data.length, 4);
      assert.equal(memberSearch.body.data.every((item) => item.id && item.title && item.details), true);
      assert.equal(memberSearch.body.data.some((item) => item.title === searchText && item.module === 'security' && item.details.includes('member-test-resource')), true);
      const amountSearch = await request(app).get('/api/v1/search').query({ q: '42' }).set(memberAuth);
      assert.equal(amountSearch.body.data.some((item) => item.module === 'costs' && item.title === searchText), true);
      const adminSearch = await request(app).get('/api/v1/search').query({ q: searchText }).set(adminAuth);
      assert.equal(adminSearch.body.data.length, 1);
      assert.equal(adminSearch.body.data[0].module, 'security');
      assert.equal(adminSearch.body.data[0].details.includes('admin-test-resource'), true);
      assert.deepEqual((await request(app).get('/api/v1/search').query({ q: '' }).set(memberAuth)).body.data, []);
      assert.deepEqual((await request(app).get('/api/v1/search').query({ q: `not-found-${suffix}` }).set(memberAuth)).body.data, []);
      assert.equal((await request(app).get('/api/v1/search').set(memberAuth)).status, 400);
      assert.equal((await request(app).get('/api/v1/search').query({ q: 'x'.repeat(101) }).set(memberAuth)).status, 400);

      const profile = await request(app).patch('/api/v1/auth/me').set(memberAuth).send({ name: 'Updated Module User' });
      assert.equal(profile.body.data.user.name, 'Updated Module User');
      assert.equal('passwordHash' in profile.body.data.user, false);
      assert.equal((await request(app).post('/api/v1/auth/change-password').set(memberAuth).send({ currentPassword: 'wrong-current-pass', newPassword: 'Another-new-passphrase-99' })).status, 400);
      const changedPassword = await request(app).post('/api/v1/auth/change-password').set(memberAuth).send({ currentPassword: 'Original-passphrase-45', newPassword: 'New-secure-passphrase-78' });
      assert.equal(changedPassword.status, 200);
      assert.equal((await request(app).get('/api/v1/auth/me').set(memberAuth)).status, 401);
      assert.equal((await request(app).get('/api/v1/auth/me').set({ Authorization: `Bearer ${changedPassword.body.data.token}` })).status, 200);

      assert.equal((await request(app).post('/api/v1/infrastructure').send({})).status, 401);
      assert.equal((await request(app).post('/api/v1/costs').set({ Authorization: `Bearer ${changedPassword.body.data.token}` }).send({ amount: -3 })).status, 400);
    } finally {
      try {
        if (mongoose.connection.readyState === 1 && /^cloudops_test_[a-z0-9]+_[a-z0-9]+$/.test(testDatabase)) {
          await Promise.all([
            InfrastructureResource.deleteMany({}),
            CostRecord.deleteMany({}),
            ApplicationLog.deleteMany({}),
            SecurityFinding.deleteMany({}),
            Notification.deleteMany({}),
            User.deleteMany({})
          ]);
        }
      } finally {
        await disconnectDatabase();
      }
    }
  });
});
