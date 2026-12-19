import * as logService from '../services/logService.js';

export async function list(req, res) {
  res.json({ data: await logService.listLogs(req.user._id, req.validatedQuery) });
}
export async function create(req, res) {
  const log = await logService.createLog(req.user._id, req.body);
  res.status(201).json({ data: log });
}
export async function get(req, res) {
  res.json({ data: await logService.getLog(req.user._id, req.params.id) });
}
export async function counts(req, res) {
  res.json({ data: await logService.countLogsBySeverity(req.user._id) });
}
