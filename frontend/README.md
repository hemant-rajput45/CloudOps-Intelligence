# CloudOps Intelligence Frontend

React, TypeScript, Vite, Tailwind CSS, React Router, and Axios application.

## Run locally

```bash
npm install
npm run dev
```

The Vite development server proxies `/api` to `http://localhost:5000`. The Express backend must be running separately. Set `VITE_API_URL` in a local `.env` to override `/api` for a deployed API. Build with `npm run build`; preview the production build with `npm run preview`.

Authentication uses the backend's `/api/v1/auth/register`, `/login`, `/me`, and `/logout` endpoints. The returned bearer token is kept in local storage for this initial client integration.
