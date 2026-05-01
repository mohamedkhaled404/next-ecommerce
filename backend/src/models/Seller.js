import mongoose from 'mongoose';

const sellerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, required: true },
  storeName: { type: String, required: true, unique: true },
  slug:      { type: String, required: true, unique: true, index: true },
  description: String,
  logo: String,
  banner: String,
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'suspended'], default: 'pending', index: true },
  payout: {
    method: { type: String, enum: ['bank', 'paypal', 'stripe'], default: 'bank' },
    accountNumber: String,
    iban: String,
    paypalEmail: String,
  },
  earnings: { total: { type: Number, default: 0 }, pending: { type: Number, default: 0 } },
}, { timestamps: true });

export default mongoose.model('Seller', sellerSchema);
