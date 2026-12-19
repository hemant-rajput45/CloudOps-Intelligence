import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  service: { type: String, required: true, trim: true, maxlength: 100 },
  provider: { type: String, enum: ['AWS', 'Azure', 'Google Cloud', 'Other'], required: true },
  amount: { type: Number, required: true, min: 0, max: 1_000_000_000 },
  currency: { type: String, required: true, uppercase: true, match: /^[A-Z]{3}$/ },
  billingDate: { type: Date, required: true },
  environment: { type: String, enum: ['production', 'staging', 'development', 'test'], required: true }
}, { timestamps: true, versionKey: false });

schema.index({ owner: 1, billingDate: -1 });
export const CostRecord = mongoose.model('CostRecord', schema);
