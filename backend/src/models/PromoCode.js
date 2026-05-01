import mongoose from 'mongoose';

const promoSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, index: true },
  type: { type: String, enum: ['percent', 'fixed'], required: true },
  value: { type: Number, required: true, min: 0 },
  minSubtotal: { type: Number, default: 0 },
  maxRedemptions: Number,
  usedCount: { type: Number, default: 0 },
  startsAt: Date,
  expiresAt: Date,
  active: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model('PromoCode', promoSchema);
