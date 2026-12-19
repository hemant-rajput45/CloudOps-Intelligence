import * as authService from '../services/authService.js';

export async function register(req, res) {
  const result = await authService.register(req.body);
  res.status(201).json({ data: result });
}
export async function login(req, res) {
  res.json({ data: await authService.login(req.body) });
}
export async function me(req, res) {
  const { id, name, email, role, createdAt } = req.user;
  res.json({ data: { user: { id, name, email, role, createdAt } } });
}
export async function logout(req, res) {
  await authService.logout(req.user);
  res.status(204).end();
}
export async function updateMe(req, res) {
  res.json({ data: { user: await authService.updateProfile(req.user.id, req.body) } });
}
export async function changePassword(req, res) {
  res.json({ data: await authService.changePassword(req.user.id, req.body) });
}
