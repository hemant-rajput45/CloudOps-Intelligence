import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  type: { type: String, required: true, trim: true, maxlength: 60 },
  provider: { type: String, enum: ['AWS', 'Azure', 'Google Cloud', 'Other'], required: true },
  region: { type: String, required: true, trim: true, maxlength: 80 },
  environment: { type: String, enum: ['production', 'staging', 'development', 'test'], required: true },
  status: { type: String, enum: ['healthy', 'attention', 'degraded', 'offline'], default: 'healthy' },
  cpuUsage: { type: Number, min: 0, max: 100, default: 0 },
  memoryUsage: { type: Number, min: 0, max: 100, default: 0 },
  monitoringSource: { type: String, enum: ['simulated'], default: 'simulated' }
}, { timestamps: true, versionKey: false });

schema.index({ owner: 1, updatedAt: -1 });
export const InfrastructureResource = mongoose.model('InfrastructureResource', schema);
