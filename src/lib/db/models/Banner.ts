import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IBanner extends Document {
  title?: string;
  image?: string;
  link?: string;
  position: number;
  active: boolean;
}

const bannerSchema = new Schema<IBanner>(
  {
    title: String,
    image: String,
    link: String,
    position: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Banner: Model<IBanner> =
  mongoose.models.Banner || mongoose.model<IBanner>('Banner', bannerSchema);
