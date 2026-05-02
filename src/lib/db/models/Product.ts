import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IProduct extends Document {
  title: string;
  slug: string;
  description?: string;
  images: Array<{ url?: string; publicId?: string }>;
  price: number;
  compareAtPrice?: number;
  currency: string;
  stock: number;
  sku?: string;
  category: mongoose.Types.ObjectId;
  seller: mongoose.Types.ObjectId;
  attributes?: Map<string, string>;
  ratingAvg: number;
  ratingCount: number;
  status: 'draft' | 'active' | 'archived';
}

const productSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: String,
    images: [{ url: String, publicId: String }],
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    currency: { type: String, default: 'USD' },
    stock: { type: Number, default: 0, min: 0 },
    sku: { type: String, index: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    seller: { type: Schema.Types.ObjectId, ref: 'Seller', required: true, index: true },
    attributes: { type: Map, of: String },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'active', 'archived'], default: 'active', index: true },
  },
  { timestamps: true },
);

productSchema.index({ title: 'text', description: 'text' });
productSchema.index({ price: 1, ratingAvg: -1 });

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>('Product', productSchema);
