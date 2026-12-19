import app from './app.js';
import { env, assertRuntimeConfig } from './src/config/env.js';
import { connectDatabase, disconnectDatabase } from './src/config/database.js';
import { logger } from './src/config/logger.js';

let server;
let shuttingDown = false;

async function start() {
  assertRuntimeConfig();
  await connectDatabase();
  server = app.listen(env.PORT, () => logger.info('HTTP server listening', { port: env.PORT, environment: env.NODE_ENV }));
}

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info('Graceful shutdown started', { signal });
  if (server) await new Promise((resolve) => server.close(resolve));
  await disconnectDatabase();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
start().catch((error) => {
  logger.error('Startup failed; check required configuration and database connectivity', { errorType: error.name, code: error.code });
  process.exitCode = 1;
});
