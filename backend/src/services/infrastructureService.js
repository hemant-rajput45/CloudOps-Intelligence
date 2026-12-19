import { InfrastructureResource } from '../models/InfrastructureResource.js';
import { escapeRegex, paginated } from '../utils/listQuery.js';
import { deleteOwnedRecord, getOwnedRecord, updateOwnedRecord } from './ownedRecordService.js';
import { createNotification } from './notificationService.js';
import { ApiError } from '../utils/ApiError.js';

function buildFilter(owner, query) {
  const filter = { owner };
  for (const key of ['environment', 'provider', 'status']) if (query[key]) filter[key] = query[key];
  if (query.search) {
    const pattern = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ name: pattern }, { type: pattern }, { region: pattern }];
  }
  return filter;
}

export const listResources = (owner, query) => paginated(InfrastructureResource, buildFilter(owner, query), query, { updatedAt: -1 });
export const createResource = (owner, data) => InfrastructureResource.create({ ...data, owner, monitoringSource: 'simulated' });
export const getResource = (owner, id) => getOwnedRecord(InfrastructureResource, owner, id, 'Infrastructure resource');
export async function updateResource(owner, id, updates) {
  if (!Object.hasOwn(updates, 'status')) return updateOwnedRecord(InfrastructureResource, owner, id, updates, 'Infrastructure resource');

  const previous = await InfrastructureResource.findOneAndUpdate(
    { _id: id, owner, status: { $ne: updates.status } },
    updates,
    { new: false, runValidators: true }
  ).lean();

  if (!previous) {
    const current = await InfrastructureResource.findOne({ _id: id, owner }).lean();
    if (!current) throw new ApiError(404, 'Infrastructure resource not found');
    const otherUpdates = Object.fromEntries(Object.entries(updates).filter(([key]) => key !== 'status'));
    return Object.keys(otherUpdates).length
      ? updateOwnedRecord(InfrastructureResource, owner, id, otherUpdates, 'Infrastructure resource')
      : current;
  }

  const current = await InfrastructureResource.findOne({ _id: id, owner }).lean();
  if (['degraded', 'offline'].includes(current.status)) {
    await createNotification({
      user: owner,
      title: current.status === 'offline' ? 'Infrastructure resource offline' : 'Infrastructure resource degraded',
      message: `${current.name} changed to ${current.status}.`,
      type: current.status === 'offline' ? 'critical' : 'warning',
      sourceModule: 'Infrastructure',
      relatedRecordId: current._id,
      eventKey: `infrastructure:${current._id}:status:${current.status}:${current.updatedAt?.getTime() ?? Date.now()}`
    });
  }
  return current;
}
export const deleteResource = (owner, id) => deleteOwnedRecord(InfrastructureResource, owner, id, 'Infrastructure resource');
