import * as securityService from '../services/securityService.js';

export async function list(req, res) {
  res.json({ data: await securityService.listFindings(req.user._id, req.validatedQuery) });
}
export async function create(req, res) {
  const finding = await securityService.createFinding(req.user._id, req.body);
  res.status(201).json({ data: finding });
}
export async function get(req, res) {
  res.json({ data: await securityService.getFinding(req.user._id, req.params.id) });
}
export async function updateStatus(req, res) {
  const finding = await securityService.updateFindingStatus(req.user._id, req.params.id, req.body.status);
  res.json({ data: finding });
}
export async function remove(req, res) {
  await securityService.deleteFinding(req.user._id, req.params.id);
  res.status(204).end();
}
