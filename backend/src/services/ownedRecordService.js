import { ApiError } from '../utils/ApiError.js';

export async function getOwnedRecord(Model, owner, id, label) {
  const record = await Model.findOne({ _id: id, owner }).lean();
  if (!record) throw new ApiError(404, `${label} not found`);
  return record;
}

export async function updateOwnedRecord(Model, owner, id, updates, label) {
  const record = await Model.findOneAndUpdate({ _id: id, owner }, updates, { new: true, runValidators: true }).lean();
  if (!record) throw new ApiError(404, `${label} not found`);
  return record;
}

export async function deleteOwnedRecord(Model, owner, id, label) {
  const record = await Model.findOneAndDelete({ _id: id, owner });
  if (!record) throw new ApiError(404, `${label} not found`);
}
