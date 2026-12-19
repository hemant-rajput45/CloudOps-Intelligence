import { SecurityFinding } from '../models/SecurityFinding.js';
import { escapeRegex, paginated } from '../utils/listQuery.js';
import { deleteOwnedRecord, getOwnedRecord, updateOwnedRecord } from './ownedRecordService.js';
import { createNotification } from './notificationService.js';

function buildFilter(owner, query) {
  const filter = { owner };
  if (query.severity) filter.severity = query.severity;
  if (query.status) filter.status = query.status;
  if (query.search) {
    const pattern = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ title: pattern }, { affectedResource: pattern }];
  }
  return filter;
}

export const listFindings = (owner, query) => paginated(SecurityFinding, buildFilter(owner, query), query);
export async function createFinding(owner, data) {
  const finding = await SecurityFinding.create({ ...data, owner });
  if (['high', 'critical'].includes(finding.severity)) {
    await createNotification({
      user: owner,
      title: finding.title,
      message: `A ${finding.severity} security finding was recorded for ${finding.affectedResource}.`,
      type: finding.severity === 'critical' ? 'critical' : 'warning',
      sourceModule: 'Security',
      relatedRecordId: finding._id,
      eventKey: `security-finding:${finding._id}:created`
    });
  }
  return finding;
}
export const getFinding = (owner, id) => getOwnedRecord(SecurityFinding, owner, id, 'Security finding');
export async function updateFindingStatus(owner, id, status) {
  const previous = await SecurityFinding.findOneAndUpdate(
    { _id: id, owner, status: { $ne: status } },
    { $set: { status } },
    { new: false, runValidators: true }
  ).lean();
  if (!previous) return getOwnedRecord(SecurityFinding, owner, id, 'Security finding');
  const finding = await SecurityFinding.findOne({ _id: id, owner }).lean();
  if (status === 'resolved') {
    await createNotification({
      user: owner,
      title: 'Security finding resolved',
      message: `${finding.title} was marked as resolved.`,
      type: 'success',
      sourceModule: 'Security',
      relatedRecordId: finding._id,
      eventKey: `security-finding:${finding._id}:resolved:${finding.updatedAt?.getTime() ?? Date.now()}`
    });
  }
  return finding;
}
export const deleteFinding = (owner, id) => deleteOwnedRecord(SecurityFinding, owner, id, 'Security finding');
