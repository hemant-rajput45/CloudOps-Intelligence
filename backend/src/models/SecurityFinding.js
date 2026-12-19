import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], required: true },
  description: { type: String, required: true, trim: true, maxlength: 4000 },
  status: { type: String, enum: ['open', 'investigating', 'resolved', 'accepted'], default: 'open' },
  affectedResource: { type: String, required: true, trim: true, maxlength: 180 }
}, { timestamps: true, versionKey: false });

schema.index({ owner: 1, status: 1, createdAt: -1 });
export const SecurityFinding = mongoose.model('SecurityFinding', schema);
