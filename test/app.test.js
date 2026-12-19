import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createApp } from "../server/app.js";
import { createDemoStore, createMongoStore } from "../server/data.js";

const server = createApp(createDemoStore()).listen(0);
let baseUrl;

before(() => {
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(() => new Promise((resolve, reject) => {
  server.close((error) => (error ? reject(error) : resolve()));
}));

test("overview exposes the operational dashboard datasets and summary", async () => {
  const response = await fetch(`${baseUrl}/api/overview`);
  const overview = await response.json();

  assert.equal(response.status, 200);
  assert.equal(overview.services.length, 4);
  assert.equal(overview.summary.activeIncidents, 2);
  assert.equal(overview.costs.monthlySpend, 48290);
  assert.equal(overview.security[0].severity, "critical");
  assert.equal(overview.notifications.length, 3);
});

test("incident status updates validate input and update the overview", async () => {
  const invalid = await fetch(`${baseUrl}/api/incidents/INC-2407`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ status: "deferred" }),
  });
  assert.equal(invalid.status, 400);

  const updated = await fetch(`${baseUrl}/api/incidents/INC-2407`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ status: "resolved" }),
  });
  assert.equal(updated.status, 200);
  assert.equal((await updated.json()).status, "resolved");

  const overview = await (await fetch(`${baseUrl}/api/overview`)).json();
  assert.equal(overview.summary.activeIncidents, 1);
});

test("unknown incidents and notifications return not found", async () => {
  const incident = await fetch(`${baseUrl}/api/incidents/does-not-exist`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ status: "open" }),
  });
  const notification = await fetch(`${baseUrl}/api/notifications/does-not-exist/read`, { method: "PATCH" });

  assert.equal(incident.status, 404);
  assert.equal(notification.status, 404);
});

test("marking a notification read updates its unread state", async () => {
  const response = await fetch(`${baseUrl}/api/notifications/NTF-701/read`, { method: "PATCH" });
  const notification = await response.json();
  const overview = await (await fetch(`${baseUrl}/api/overview`)).json();

  assert.equal(response.status, 200);
  assert.equal(notification.unread, false);
  assert.equal(overview.summary.unreadNotifications, 1);
});

test("Mongo-backed incidents expose updateable public IDs", async () => {
  const record = { _id: "507f1f77bcf86cd799439011", title: "Test incident", status: "open" };
  const model = {
    base: { Types: { ObjectId: { isValid: (id) => id === record._id } } },
    find: () => ({ sort: () => ({ lean: async () => [record] }) }),
    findByIdAndUpdate: (_id, update) => ({ lean: async () => ({ ...record, ...update }) }),
  };
  const store = createMongoStore(model);

  assert.equal((await store.listIncidents())[0].id, record._id);
  assert.equal((await store.updateIncident(record._id, "resolved")).status, "resolved");
  assert.equal(await store.updateIncident("not-an-object-id", "resolved"), null);
});
