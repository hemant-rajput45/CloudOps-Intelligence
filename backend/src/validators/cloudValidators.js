import Joi from 'joi';

const page = Joi.number().integer().min(1).default(1);
const limit = Joi.number().integer().min(1).max(100).default(20);
const search = Joi.string().trim().max(120).allow('');
const environment = Joi.string().valid('production', 'staging', 'development', 'test');
const provider = Joi.string().valid('AWS', 'Azure', 'Google Cloud', 'Other');
const pagination = { page, limit, search };

export const infrastructureCreateSchema = Joi.object({
  name: Joi.string().trim().min(1).max(120).required(),
  type: Joi.string().trim().min(1).max(60).required(),
  provider: provider.required(),
  region: Joi.string().trim().min(1).max(80).required(),
  environment: environment.required(),
  status: Joi.string().valid('healthy', 'attention', 'degraded', 'offline').default('healthy'),
  cpuUsage: Joi.number().min(0).max(100).default(0),
  memoryUsage: Joi.number().min(0).max(100).default(0)
});
export const infrastructureUpdateSchema = infrastructureCreateSchema.fork(['name', 'type', 'provider', 'region', 'environment'], (schema) => schema.optional()).min(1);
export const infrastructureQuerySchema = Joi.object({ ...pagination, environment, provider, status: Joi.string().valid('healthy', 'attention', 'degraded', 'offline') });

export const costCreateSchema = Joi.object({
  service: Joi.string().trim().min(1).max(100).required(),
  provider: provider.required(),
  amount: Joi.number().min(0).max(1_000_000_000).required(),
  currency: Joi.string().trim().uppercase().regex(/^[A-Z]{3}$/).required(),
  billingDate: Joi.date().iso().required(),
  environment: environment.required()
});
export const costUpdateSchema = costCreateSchema.fork(['service', 'provider', 'amount', 'currency', 'billingDate', 'environment'], (schema) => schema.optional()).min(1);
export const costQuerySchema = Joi.object({ ...pagination, environment, provider, service: Joi.string().trim().max(100), currency: Joi.string().trim().uppercase().regex(/^[A-Z]{3}$/) });
export const costSummaryQuerySchema = Joi.object({ search, environment, provider, currency: Joi.string().trim().uppercase().regex(/^[A-Z]{3}$/) });

export const logCreateSchema = Joi.object({
  service: Joi.string().trim().min(1).max(100).required(),
  severity: Joi.string().valid('debug', 'info', 'warning', 'error', 'critical').required(),
  message: Joi.string().trim().min(1).max(4000).required(),
  timestamp: Joi.date().iso().default(() => new Date())
});
export const logQuerySchema = Joi.object({ ...pagination, service: Joi.string().trim().max(100), severity: Joi.string().valid('debug', 'info', 'warning', 'error', 'critical') });

export const findingCreateSchema = Joi.object({
  title: Joi.string().trim().min(1).max(180).required(),
  severity: Joi.string().valid('low', 'medium', 'high', 'critical').required(),
  description: Joi.string().trim().min(1).max(4000).required(),
  status: Joi.string().valid('open', 'investigating', 'resolved', 'accepted').default('open'),
  affectedResource: Joi.string().trim().min(1).max(180).required()
});
export const findingUpdateSchema = Joi.object({ status: Joi.string().valid('open', 'investigating', 'resolved', 'accepted').required() });
export const findingQuerySchema = Joi.object({ ...pagination, severity: Joi.string().valid('low', 'medium', 'high', 'critical'), status: Joi.string().valid('open', 'investigating', 'resolved', 'accepted') });

export const globalSearchQuerySchema = Joi.object({
  q: Joi.string().trim().max(100).allow('').required()
});

export const notificationListQuerySchema = Joi.object({ page, limit });
