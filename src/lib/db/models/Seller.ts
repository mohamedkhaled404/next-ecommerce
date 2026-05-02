import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ISeller extends Document {
  user: mongoose.Types.ObjectId;
  storeName: string;
  slug: string;
  description?: string;
  logo?: string;
  banner?: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  payout: {
    method: 'bank' | 'paypal' | 'stripe';
    accountNumber?: string;
    iban?: string;
    paypalEmail?: string;
  };
  earnings: { total: number; pending: number };
}

const sellerSchema = new Schema<ISeller>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', unique: true, required: true },
    storeName: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: String,
    logo: String,
    banner: String,
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'suspended'],
      default: 'pending',
      index: true,
    },
    payout: {
      method: { type: String, enum: ['bank', 'paypal', 'stripe'], default: 'bank' },
      accountNumber: String,
      iban: String,
      paypalEmail: String,
    },
    earnings: { total: { type: Number, default: 0 }, pending: { type: Number, default: 0 } },
  },
  { timestamps: true },
);

export const Seller: Model<ISeller> =
  mongoose.models.Seller || mongoose.model<ISeller>('Seller', sellerSchema);
