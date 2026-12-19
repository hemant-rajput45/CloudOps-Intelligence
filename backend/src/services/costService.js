import { CostRecord } from '../models/CostRecord.js';
import { escapeRegex, paginated } from '../utils/listQuery.js';
import { deleteOwnedRecord, getOwnedRecord, updateOwnedRecord } from './ownedRecordService.js';
import { createNotification } from './notificationService.js';

function buildFilter(owner, query) {
  const filter = { owner };
  for (const key of ['environment', 'provider', 'currency']) if (query[key]) filter[key] = query[key];
  if (query.service) filter.service = new RegExp(escapeRegex(query.service), 'i');
  if (query.search) {
    const pattern = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ service: pattern }, { provider: pattern }, { environment: pattern }];
  }
  return filter;
}

export const listCosts = (owner, query) => paginated(CostRecord, buildFilter(owner, query), query, { billingDate: -1, createdAt: -1 });
export async function createCost(owner, data) {
  const record = await CostRecord.create({ ...data, owner });
  await createNotification({
    user: owner,
    title: 'Cost record added',
    message: `${record.service} billing record saved (${record.amount} ${record.currency}).`,
    type: 'info',
    sourceModule: 'Cost Management',
    relatedRecordId: record._id,
    eventKey: `cost-record:${record._id}:created`
  });
  return record;
}
export const getCost = (owner, id) => getOwnedRecord(CostRecord, owner, id, 'Cost record');
export const updateCost = (owner, id, updates) => updateOwnedRecord(CostRecord, owner, id, updates, 'Cost record');
export const deleteCost = (owner, id) => deleteOwnedRecord(CostRecord, owner, id, 'Cost record');

export async function getCostSummary(owner, query) {
  const match = buildFilter(owner, query);
  const [totals, services] = await Promise.all([
    CostRecord.aggregate([
      { $match: match },
      { $group: { _id: { currency: '$currency', provider: '$provider' }, total: { $sum: '$amount' }, records: { $sum: 1 } } },
      { $sort: { '_id.currency': 1, '_id.provider': 1 } }
    ]),
    CostRecord.aggregate([
      { $match: match },
      { $group: { _id: { service: '$service', currency: '$currency' }, total: { $sum: '$amount' }, records: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ])
  ]);
  return { totals, byService: services };
}
