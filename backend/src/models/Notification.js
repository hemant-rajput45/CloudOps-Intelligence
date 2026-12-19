import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 140 },
  message: { type: String, required: true, trim: true, maxlength: 500 },
  type: { type: String, enum: ['info', 'warning', 'critical', 'success'], required: true },
  sourceModule: { type: String, enum: ['Infrastructure', 'Cost Management', 'Observability', 'Security'], required: true },
  relatedRecordId: { type: mongoose.Schema.Types.ObjectId },
  isRead: { type: Boolean, default: false },
  eventKey: { type: String, required: true, trim: true, maxlength: 240 },
  createdAt: { type: Date, default: Date.now, required: true }
}, { versionKey: false });

notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ user: 1, eventKey: 1 }, { unique: true });

export const Notification = mongoose.model('Notification', notificationSchema);
