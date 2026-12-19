import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  service: { type: String, required: true, trim: true, maxlength: 100 },
  severity: { type: String, enum: ['debug', 'info', 'warning', 'error', 'critical'], required: true },
  message: { type: String, required: true, trim: true, maxlength: 4000 },
  timestamp: { type: Date, required: true, default: Date.now }
}, { timestamps: true, versionKey: false });

schema.index({ owner: 1, timestamp: -1 });
export const ApplicationLog = mongoose.model('ApplicationLog', schema);
