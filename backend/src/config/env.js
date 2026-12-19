import dotenv from 'dotenv';
import Joi from 'joi';

dotenv.config();

const schema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  PORT: Joi.number().port().default(5000),
  MONGO_URI: Joi.string().allow('').default(''),
  JWT_SECRET: Joi.string().allow('').default(''),
  JWT_EXPIRES_IN: Joi.string().default('1d'),
  CORS_ORIGIN: Joi.string().default('http://localhost:3000')
}).unknown(true);

const { error, value } = schema.validate(process.env, { convert: true });
if (error) throw new Error(`Invalid environment configuration: ${error.message}`);

export const env = Object.freeze(value);
export function assertRuntimeConfig({ requireDatabase = true } = {}) {
  const missing = [];
  if (requireDatabase && !env.MONGO_URI) missing.push('MONGO_URI');
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) missing.push('JWT_SECRET (at least 32 characters)');
  if (missing.length) throw new Error(`Missing or invalid required configuration: ${missing.join(', ')}`);
}
