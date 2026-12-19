import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { env } from './src/config/env.js';
import { assertRuntimeConfig } from './src/config/env.js';
import authRoutes from './src/routes/authRoutes.js';
import infrastructureRoutes from './src/routes/infrastructureRoutes.js';
import costRoutes from './src/routes/costRoutes.js';
import logRoutes from './src/routes/logRoutes.js';
import securityRoutes from './src/routes/securityRoutes.js';
import searchRoutes from './src/routes/searchRoutes.js';
import notificationRoutes from './src/routes/notificationRoutes.js';
import { errorHandler, notFound } from './src/middleware/errorHandler.js';

assertRuntimeConfig({ requireDatabase: false });
const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()), methods: ['GET', 'POST', 'PATCH', 'DELETE'], allowedHeaders: ['Content-Type', 'Authorization'] }));
app.use(express.json({ limit: '10kb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: 'draft-7', legacyHeaders: false }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));
app.get('/api/v1', (_req, res) => res.json({ name: 'CloudOps Intelligence API', version: '1.0.0', status: 'ok' }));
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/infrastructure', infrastructureRoutes);
app.use('/api/v1/costs', costRoutes);
app.use('/api/v1/logs', logRoutes);
app.use('/api/v1/security/findings', securityRoutes);
app.use('/api/v1/search', searchRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
