# CloudOps Intelligence

CloudOps Intelligence is a MERN-stack application for managing cloud operations records through a single dashboard. It includes account authentication, infrastructure inventory, cost records, application logs, security findings, notifications, and cross-module search.

The project is an internship assessment MVP. Infrastructure monitoring values and operational records are application-managed; the application does not connect to live AWS, Azure, or Google Cloud monitoring or billing APIs.

## Features and modules

- **Authentication and profile:** registration, login, JWT bearer authentication, profile updates, password changes, logout token revocation, and user/admin authorization.
- **Dashboard:** summary view of application-managed infrastructure and operations information.
- **Infrastructure:** create, list, view, update, and delete resource records; filter by provider, environment, and status. Utilization information is simulated.
- **Costs:** manage cost records and view summaries based on records stored in the application.
- **Observability:** create and browse application log records, filter by service and severity, search, paginate, and view severity counts. Logs are entered through the application API rather than collected from live infrastructure.
- **Security findings:** manage findings and statuses. Status changes and deletion are admin-only.
- **Global search:** search a signed-in user's infrastructure, costs, logs, and findings.
- **Notifications:** list user notifications, check unread counts, mark notifications read, and delete them.
- **Settings:** manage the signed-in user's profile and password.

## Technology stack

| Area | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js 20+, Express 4 |
| Database | MongoDB Atlas, MongoDB Node.js driver, Mongoose |
| Authentication | JWT, bcrypt |
| Validation and middleware | Joi, Helmet, CORS, express-rate-limit |
| Logging | Winston |
| Tests | Node.js built-in test runner, Supertest |

## Architecture

```text
React + TypeScript (Vite)
          |
          | Axios (/api; Vite proxies to localhost:5000 in development)
          v
Express API
  |-- authentication, validation, rate limiting, error handling
  |-- controllers and services
  v
Mongoose models
          |
          v
MongoDB Atlas
```

## Project structure

```text
CloudOps-Intelligence/
Γö£ΓöÇΓöÇ backend/
Γöé   Γö£ΓöÇΓöÇ app.js                 # Express app and API route mounts
Γöé   Γö£ΓöÇΓöÇ server.js              # Runtime configuration, database startup, HTTP listener
Γöé   Γö£ΓöÇΓöÇ src/
Γöé   Γöé   Γö£ΓöÇΓöÇ config/            # Environment, database, and logger configuration
Γöé   Γöé   Γö£ΓöÇΓöÇ controllers/       # HTTP handlers
Γöé   Γöé   Γö£ΓöÇΓöÇ middleware/        # Authentication, validation, and error handling
Γöé   Γöé   Γö£ΓöÇΓöÇ models/            # Mongoose models
Γöé   Γöé   Γö£ΓöÇΓöÇ routes/            # Versioned API routes
Γöé   Γöé   Γö£ΓöÇΓöÇ services/          # Application and data-access logic
Γöé   Γöé   Γö£ΓöÇΓöÇ validators/        # Joi request schemas
Γöé   Γöé   ΓööΓöÇΓöÇ utils/             # Shared API and query helpers
Γöé   Γö£ΓöÇΓöÇ tests/                 # API, service, database, and integration tests
Γöé   ΓööΓöÇΓöÇ package.json
Γö£ΓöÇΓöÇ frontend/
Γöé   Γö£ΓöÇΓöÇ src/
Γöé   Γöé   Γö£ΓöÇΓöÇ components/        # Shared UI and navigation components
Γöé   Γöé   Γö£ΓöÇΓöÇ context/           # Authentication context
Γöé   Γöé   Γö£ΓöÇΓöÇ pages/             # Dashboard and module pages
Γöé   Γöé   Γö£ΓöÇΓöÇ services/          # Axios API client
Γöé   Γöé   ΓööΓöÇΓöÇ types/             # TypeScript types
Γöé   Γö£ΓöÇΓöÇ package.json
Γöé   ΓööΓöÇΓöÇ vite.config.ts
ΓööΓöÇΓöÇ README.md
```

## Installation and setup

### Prerequisites

- Node.js 20 or newer and npm
- A MongoDB Atlas deployment with a database user and network access configured for the machine running the backend
- Git

Clone the repository and install dependencies in both packages:

```bash
git clone https://github.com/hemant-rajput45/CloudOps-Intelligence.git
cd CloudOps-Intelligence
cd backend && npm install
cd ../frontend && npm install
```

Create `backend/.env` with values for the following variables. Use your own Atlas connection string and a randomly generated JWT secret of at least 32 characters. URL-encode reserved characters in MongoDB credentials. Keep `.env` private and do not commit it.

```env
PORT=5000
NODE_ENV=development
MONGO_URI=<your MongoDB Atlas connection string>
JWT_SECRET=<your random secret of at least 32 characters>
JWT_EXPIRES_IN=1d
CORS_ORIGIN=http://localhost:5173
```

The backend loads these values from `backend/.env`. `CORS_ORIGIN` accepts a comma-separated list of origins. The frontend uses `/api` by default, which the Vite development server proxies to `http://localhost:5000`; `frontend/.env` can set `VITE_API_URL` to a different API base URL.

## Run the application

Run the backend in one terminal:

```bash
cd backend
npm run dev
```

For a non-watch backend process, use `npm start` from `backend/`.

Run the frontend in another terminal:

```bash
cd frontend
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). The backend connects to MongoDB and checks connectivity before it starts listening on port 5000.

## API documentation

The API uses JSON. Protected routes require `Authorization: Bearer <token>`. Paginated list responses include `data.items` and `data.pagination` (`page`, `limit`, `total`, `pages`); the maximum page size is 100. Joi validation returns a `400` response for invalid requests. Resource records are scoped to their owner.

### Health and metadata

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | Health status and timestamp |
| `GET` | `/api/v1` | Public | API name, version, and status |

### Authentication and profile

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Create an account and return a token |
| `POST` | `/api/v1/auth/login` | Public | Authenticate and return a token |
| `GET` | `/api/v1/auth/me` | Signed-in user | Get the current profile |
| `PATCH` | `/api/v1/auth/me` | Signed-in user | Update profile name or email |
| `POST` | `/api/v1/auth/change-password` | Signed-in user | Verify current password, change it, and return a replacement token |
| `POST` | `/api/v1/auth/logout` | Signed-in user | Revoke current tokens by updating the user's token version |

### Application modules

| Endpoint | Methods and purpose | Access |
|---|---|---|
| `/api/v1/infrastructure` | `GET` list, `POST` create; `GET`, `PATCH`, `DELETE /:id` manage a resource | Signed-in user |
| `/api/v1/costs` | `GET` list, `POST` create; `GET`, `PATCH`, `DELETE /:id`; `GET /summary` | Signed-in user |
| `/api/v1/logs` | `GET` list, `POST` create; `GET /:id`; `GET /counts` | Signed-in user |
| `/api/v1/security/findings` | `GET` list, `POST` create, `GET /:id`; `PATCH /:id/status` and `DELETE /:id` | Signed-in user; status changes and delete require admin role |
| `/api/v1/search` | `GET` search across infrastructure, costs, logs, and findings using query parameter `q` | Signed-in user |
| `/api/v1/notifications` | `GET` list; `GET /unread-count`; `PATCH /read-all`; `PATCH /:id/read`; `DELETE /:id` | Signed-in user |

Infrastructure, cost, log, and finding lists accept pagination parameters `page` and `limit`. Module query filters include search text, provider, environment, status, severity, service, and currency where applicable. Exact accepted values are validated by the backend request schemas.

Example public health request:

```bash
curl http://localhost:5000/api/health
```

Example protected request (replace `YOUR_TOKEN` with a token returned by registration or login):

```bash
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:5000/api/v1/auth/me
```

## Testing and verification

Run backend tests with MongoDB configuration available:

```bash
cd backend
npm test
```

The suite includes HTTP/API and authentication tests, database-module tests, and a MongoDB-backed cloud-module integration test. The integration test connects to a uniquely named `cloudops_test_*` database and removes its test documents during cleanup. It requires the configured Atlas deployment to be reachable.

Build-check the frontend:

```bash
cd frontend
npm run build
```

**Verification on 2026-12-21:** `npm run build` passed. `npm test` ran 13 tests: 12 passed and the MongoDB integration test failed because DNS SRV lookup timed out (`querySrv ETIMEOUT` for the Atlas host). This result does not verify a successful Atlas connection; rerun the suite from a network that can resolve and reach the configured Atlas deployment.

## Screenshots

No screenshots are currently included in the repository.

## AI-assisted development experience

AI-assisted development tools were used for repository exploration, code analysis, and debugging support. Generated suggestions were reviewed by the developer, with tests and application behavior checked where available.

### Code0 development activities

The following Code0 activities are reported in the project materials:

1. Connected to and indexed the repository to support codebase exploration.
2. Reviewed backend and frontend architecture, authentication, API design, database access, and security considerations.
3. Investigated MongoDB Atlas connection failures by examining connection configuration and environment loading.
4. Added sanitized MongoDB error diagnostics and a regression test for credential-safe logging.

## Security considerations

- Passwords are stored as bcrypt hashes; JWTs protect authenticated API operations.
- The backend validates request payloads, uses Helmet, applies a request rate limit, and returns generic internal error responses.
- Keep `backend/.env` out of version control. Never place database credentials or JWT secrets in source files, screenshots, issues, or logs.
- Restrict MongoDB Atlas network access to the required addresses and use a database user with only the permissions the application needs.
- Finding status changes and deletion require the admin role; ordinary users can only access their own records.

## Current limitations

- No live cloud provider monitoring, telemetry, or billing API integration is present. Resource utilization values are simulated, logs are application-managed, and costs are stored application records.
- The application is an internship assessment MVP and has not been presented as a production-certified cloud operations platform.
- The MongoDB-backed integration test depends on working DNS and network access to the configured Atlas deployment.
