import { logger } from '../config/logger.js';

export function notFound(req, _res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.path}`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(error, _req, res, _next) {
  const isValidationError = error.name === 'ValidationError';
  const isCastError = error.name === 'CastError';
  const isDuplicateKeyError = error.code === 11000;
  const statusCode = error.statusCode || (isValidationError || isCastError ? 400 : isDuplicateKeyError ? 409 : 500);
  if (statusCode >= 500) logger.error('Request failed', { errorType: error.name, code: error.code });
  const message = statusCode >= 500
    ? 'Internal server error'
    : isValidationError
      ? 'Invalid data'
      : isCastError
        ? 'Invalid resource identifier'
        : isDuplicateKeyError
          ? 'A record with these details already exists'
          : error.message;
  const body = { error: message };
  if (error.details) body.details = error.details;
  res.status(statusCode).json(body);
}
