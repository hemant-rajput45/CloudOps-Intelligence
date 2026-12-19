import { Notification } from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';

export async function createNotification(notification) {
  const filter = { user: notification.user, eventKey: notification.eventKey };
  try {
    return await Notification.findOneAndUpdate(filter, { $setOnInsert: notification }, {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true
    }).lean();
  } catch (error) {
    if (error.code !== 11000) throw error;
    return Notification.findOne(filter).lean();
  }
}

export async function listNotifications(user, { page, limit }) {
  const filter = { user };
  const [items, total] = await Promise.all([
    Notification.find(filter)
      .select('title message type sourceModule relatedRecordId isRead createdAt')
      .sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Notification.countDocuments(filter)
  ]);
  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export const getUnreadCount = (user) => Notification.countDocuments({ user, isRead: false });

export async function markNotificationRead(user, id) {
  const notification = await Notification.findOneAndUpdate(
    { _id: id, user }, { $set: { isRead: true } }, { new: true, runValidators: true }
  ).select('title message type sourceModule relatedRecordId isRead createdAt').lean();
  if (!notification) throw new ApiError(404, 'Notification not found');
  return notification;
}

export async function markAllNotificationsRead(user) {
  const result = await Notification.updateMany({ user, isRead: false }, { $set: { isRead: true } });
  return { modifiedCount: result.modifiedCount };
}

export async function deleteNotification(user, id) {
  const notification = await Notification.findOneAndDelete({ _id: id, user });
  if (!notification) throw new ApiError(404, 'Notification not found');
}
