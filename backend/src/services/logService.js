import { ApplicationLog } from '../models/ApplicationLog.js';
import { escapeRegex, paginated } from '../utils/listQuery.js';
import { getOwnedRecord } from './ownedRecordService.js';
import { createNotification } from './notificationService.js';

function buildFilter(owner, query) {
  const filter = { owner };
  if (query.severity) filter.severity = query.severity;
  if (query.service) filter.service = new RegExp(escapeRegex(query.service), 'i');
  if (query.search) {
    const pattern = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ service: pattern }, { message: pattern }];
  }
  return filter;
}

export const listLogs = (owner, query) => paginated(ApplicationLog, buildFilter(owner, query), query, { timestamp: -1 });
export async function createLog(owner, data) {
  const log = await ApplicationLog.create({ ...data, owner });
  if (['critical', 'error'].includes(log.severity)) {
    await createNotification({
      user: owner,
      title: log.severity === 'critical' ? 'Critical application log' : 'Application error logged',
      message: `${log.severity.toUpperCase()} log recorded for ${log.service}.`,
      type: log.severity === 'critical' ? 'critical' : 'warning',
      sourceModule: 'Observability',
      relatedRecordId: log._id,
      eventKey: `application-log:${log._id}:created`
    });
  }
  return log;
}
export const getLog = (owner, id) => getOwnedRecord(ApplicationLog, owner, id, 'Application log');

export async function countLogsBySeverity(owner) {
  const result = await ApplicationLog.aggregate([
    { $match: { owner } },
    { $group: { _id: '$severity', count: { $sum: 1 } } }
  ]);
  const counts = Object.fromEntries(['debug', 'info', 'warning', 'error', 'critical'].map((severity) => [severity, 0]));
  for (const item of result) counts[item._id] = item.count;
  return { counts, total: result.reduce((sum, item) => sum + item.count, 0) };
}
