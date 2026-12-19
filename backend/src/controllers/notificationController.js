import * as notificationService from '../services/notificationService.js';

export async function list(req, res) {
  res.json({ data: await notificationService.listNotifications(req.user._id, req.validatedQuery) });
}

export async function unreadCount(req, res) {
  const unreadCount = await notificationService.getUnreadCount(req.user._id);
  res.json({ data: { unreadCount } });
}

export async function markRead(req, res) {
  res.json({ data: await notificationService.markNotificationRead(req.user._id, req.params.id) });
}

export async function markAllRead(req, res) {
  res.json({ data: await notificationService.markAllNotificationsRead(req.user._id) });
}

export async function remove(req, res) {
  await notificationService.deleteNotification(req.user._id, req.params.id);
  res.status(204).end();
}
