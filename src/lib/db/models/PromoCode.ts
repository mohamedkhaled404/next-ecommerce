import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IPromoCode extends Document {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minSubtotal: number;
  maxRedemptions?: number;
  usedCount: number;
  startsAt?: Date;
  expiresAt?: Date;
  active: boolean;
}

const promoSchema = new Schema<IPromoCode>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, index: true },
    type: { type: String, enum: ['percent', 'fixed'], required: true },
    value: { type: Number, required: true, min: 0 },
    minSubtotal: { type: Number, default: 0 },
    maxRedemptions: Number,
    usedCount: { type: Number, default: 0 },
    startsAt: Date,
    expiresAt: Date,
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const PromoCode: Model<IPromoCode> =
  mongoose.models.PromoCode || mongoose.model<IPromoCode>('PromoCode', promoSchema);
