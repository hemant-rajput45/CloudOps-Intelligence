# CloudOps Intelligence

CloudOps Intelligence is a MERN operations dashboard for infrastructure health, incident response, cloud spend, observability, security findings, and notifications.

The app starts with sample data so the dashboard works without cloud credentials or a database. Set `MONGODB_URI` to persist incident records in MongoDB; services, cost, metrics, security findings, and notifications currently use the bundled demo dataset.

## Run locally

Requires Node.js 20.19+ and npm.

```sh
npm install
npm run server
```

In a second terminal, start the React development server:

```sh
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`). The Vite server proxies `/api` requests to the Express API on port 3000.

To use MongoDB, set `MONGODB_URI` before starting the API. `.env.example` shows the supported variable.

## Production

```sh
npm run build
npm start
```

The Express server serves the built React app and API on port 3000.

## API

- `GET /api/health` and `GET /api/overview`
- `GET /api/incidents` and `PATCH /api/incidents/:id` with `{ "status": "open" | "investigating" | "resolved" }`
- `GET /api/costs`, `GET /api/observability`, `GET /api/security`, and `GET /api/notifications`
- `PATCH /api/notifications/:id/read`

Run the API tests with `npm test`.
