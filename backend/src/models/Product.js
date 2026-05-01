import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug:  { type: String, required: true, unique: true, index: true },
  description: String,
  images: [{ url: String, publicId: String }],
  price:    { type: Number, required: true, min: 0 },
  compareAtPrice: { type: Number, min: 0 },
  currency: { type: String, default: 'USD' },
  stock:    { type: Number, default: 0, min: 0 },
  sku:      { type: String, index: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
  seller:   { type: mongoose.Schema.Types.ObjectId, ref: 'Seller', required: true, index: true },
  attributes: { type: Map, of: String }, // size, color, etc
  ratingAvg:   { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  status: { type: String, enum: ['draft', 'active', 'archived'], default: 'active', index: true },
}, { timestamps: true });

productSchema.index({ title: 'text', description: 'text' });
productSchema.index({ price: 1, ratingAvg: -1 });

export default mongoose.model('Product', productSchema);
