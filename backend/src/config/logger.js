import winston from 'winston';
import { env } from './env.js';

const redact = (value) => {
  if (typeof value === 'string') return value.replace(/(mongodb(?:\+srv)?:\/\/[^:\s/]+:)[^@\s]+@/gi, '$1[REDACTED]');
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) value[key] = redact(value[key]);
  }
  return value;
};
const secretFilter = winston.format((info) => redact(info));

export const logger = winston.createLogger({
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(secretFilter(), winston.format.timestamp(), winston.format.errors({ stack: true }), winston.format.json()),
  transports: [new winston.transports.Console()]
});
