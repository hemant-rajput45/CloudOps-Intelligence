import * as infrastructureService from '../services/infrastructureService.js';

export async function list(req, res) {
  res.json({ data: await infrastructureService.listResources(req.user._id, req.validatedQuery) });
}
export async function create(req, res) {
  const resource = await infrastructureService.createResource(req.user._id, req.body);
  res.status(201).json({ data: resource });
}
export async function get(req, res) {
  res.json({ data: await infrastructureService.getResource(req.user._id, req.params.id) });
}
export async function update(req, res) {
  res.json({ data: await infrastructureService.updateResource(req.user._id, req.params.id, req.body) });
}
export async function remove(req, res) {
  await infrastructureService.deleteResource(req.user._id, req.params.id);
  res.status(204).end();
}
