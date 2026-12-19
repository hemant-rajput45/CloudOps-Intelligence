import * as costService from '../services/costService.js';

export async function list(req, res) {
  res.json({ data: await costService.listCosts(req.user._id, req.validatedQuery) });
}
export async function create(req, res) {
  const cost = await costService.createCost(req.user._id, req.body);
  res.status(201).json({ data: cost });
}
export async function get(req, res) {
  res.json({ data: await costService.getCost(req.user._id, req.params.id) });
}
export async function update(req, res) {
  res.json({ data: await costService.updateCost(req.user._id, req.params.id, req.body) });
}
export async function remove(req, res) {
  await costService.deleteCost(req.user._id, req.params.id);
  res.status(204).end();
}
export async function summary(req, res) {
  res.json({ data: await costService.getCostSummary(req.user._id, req.validatedQuery) });
}
