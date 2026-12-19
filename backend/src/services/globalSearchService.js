import { InfrastructureResource } from '../models/InfrastructureResource.js';
import { CostRecord } from '../models/CostRecord.js';
import { ApplicationLog } from '../models/ApplicationLog.js';
import { SecurityFinding } from '../models/SecurityFinding.js';
import { escapeRegex } from '../utils/listQuery.js';

const RESULTS_PER_MODULE = 5;

function buildSearchFilter(owner, fields, query) {
  return {
    owner,
    $or: fields.map((field) => ({ [field]: new RegExp(escapeRegex(query), 'i') }))
  };
}

function buildCostSearchFilter(owner, query) {
  const filter = buildSearchFilter(owner, ['service', 'provider', 'currency', 'environment'], query);
  if (/^\d+(?:\.\d+)?$/.test(query)) filter.$or.push({ amount: Number(query) });
  if (/^\d{4}-\d{2}-\d{2}$/.test(query)) {
    const start = new Date(`${query}T00:00:00.000Z`);
    if (Number.isFinite(start.getTime()) && start.toISOString().slice(0, 10) === query) {
      filter.$or.push({ billingDate: { $gte: start, $lt: new Date(start.getTime() + 86_400_000) } });
    }
  }
  return filter;
}

export async function searchRecords(owner, rawQuery) {
  const query = rawQuery.trim();
  if (!query) return [];

  const [infrastructure, costs, logs, findings] = await Promise.all([
    InfrastructureResource.find(buildSearchFilter(owner, ['name', 'type', 'provider', 'region', 'environment', 'status'], query))
      .select('name type provider region environment status')
      .sort({ updatedAt: -1 }).limit(RESULTS_PER_MODULE).lean(),
    CostRecord.find(buildCostSearchFilter(owner, query))
      .select('service provider amount currency environment')
      .sort({ billingDate: -1 }).limit(RESULTS_PER_MODULE).lean(),
    ApplicationLog.find(buildSearchFilter(owner, ['service', 'severity', 'message'], query))
      .select('service severity message')
      .sort({ timestamp: -1 }).limit(RESULTS_PER_MODULE).lean(),
    SecurityFinding.find(buildSearchFilter(owner, ['title', 'severity', 'description', 'status', 'affectedResource'], query))
      .select('title severity description status affectedResource')
      .sort({ createdAt: -1 }).limit(RESULTS_PER_MODULE).lean()
  ]);

  return [
    ...infrastructure.map((record) => ({
      id: String(record._id), module: 'infrastructure', title: record.name,
      details: `${record.type} · ${record.provider} · ${record.region} · ${record.environment}`
    })),
    ...costs.map((record) => ({
      id: String(record._id), module: 'costs', title: record.service,
      details: `${record.provider} · ${record.amount} ${record.currency} · ${record.environment}`
    })),
    ...logs.map((record) => ({
      id: String(record._id), module: 'observability', title: record.service,
      details: `${record.severity.toUpperCase()} · ${record.message.slice(0, 180)}`
    })),
    ...findings.map((record) => ({
      id: String(record._id), module: 'security', title: record.title,
      details: `${record.severity.toUpperCase()} · ${record.status} · ${record.affectedResource} · ${record.description.slice(0, 140)}`
    }))
  ];
}
