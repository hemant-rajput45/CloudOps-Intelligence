# CloudOps Intelligence Backend

Node.js and Express API using MongoDB Atlas, Mongoose, JWT, bcrypt, Joi, Helmet, CORS, rate limiting, and Winston.

## Setup

1. Install Node.js 20 or newer.
2. Run `npm install` from this directory.
3. Set `MONGO_URI` and `JWT_SECRET` in `.env`. The local `.env` is ignored by Git. Use the Atlas connection string format in `.env.example`; URL-encode special characters in the password. Do not share credentials in chat or commit them.
4. Run `npm run dev` for watch mode, `npm start` for production mode, and `npm test` for tests.

The server verifies MongoDB with an admin ping before listening. A successful connection is logged; startup exits with an error when configuration or the database connection is unavailable.

## API

- `GET /api/health`
- `GET /api/v1`
- `POST /api/v1/auth/register` — `{ "name", "email", "password" }` (password at least 12 characters)
- `POST /api/v1/auth/login` — `{ "email", "password" }`
- `GET /api/v1/auth/me` — requires `Authorization: Bearer <token>`
- `POST /api/v1/auth/logout` — revokes current tokens for this user
- `PATCH /api/v1/auth/me` — updates the signed-in user's name or email
- `POST /api/v1/auth/change-password` — requires the current password, rotates the JWT version, and returns a replacement token

### Cloud modules

All module APIs require `Authorization: Bearer <token>`. List endpoints return `{ data: { items, pagination: { page, limit, total, pages } } }` and accept `page` and `limit` (maximum 100).

- `/api/v1/infrastructure` — `GET`, `POST`; `GET/PATCH/DELETE /:id`. Search by `search`; filter by `provider`, `environment`, and `status`. CPU and memory values are marked `monitoringSource: simulated` and are not live telemetry.
- `/api/v1/costs` — `GET`, `POST`; `GET/PATCH/DELETE /:id`; `GET /summary` returns totals grouped by currency/provider and service/currency from stored records.
- `/api/v1/logs` — `GET`, `POST`; `GET /:id`; `GET /counts`. Filter by severity and service, or search service/message. Log ingestion is manual in this MVP.
- `/api/v1/security/findings` — `GET`, `POST`; `GET /:id`; `PATCH /:id/status` and `DELETE /:id` are admin-only.

Infrastructure, cost, log, and finding records are scoped to their creating account. Security finding status/deletion authorization uses the existing `user.role`; users may report findings, while only admins may change status or delete them.

Registration and login return a bearer token. Logout increments the user's token version, invalidating previously issued tokens. Roles default to `user`; role assignment must be managed through a trusted administrative workflow.

## Configuration

`PORT`, `NODE_ENV`, `MONGO_URI`, `JWT_SECRET` (minimum 32 characters), `JWT_EXPIRES_IN`, and `CORS_ORIGIN` (comma-separated origins).

## Tests

`npm test` runs API/security, connection-module, and Atlas-backed integration tests. The integration test writes only to a uniquely named `cloudops_test_*` database and removes its test documents during cleanup; the configured `cloudops` database is not used for test fixtures. Atlas access requires valid credentials and network access.
