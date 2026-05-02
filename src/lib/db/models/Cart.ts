import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ICart extends Document {
  user?: mongoose.Types.ObjectId | null;
  guestId?: string | null;
  items: Array<{ product: mongoose.Types.ObjectId; quantity: number; price: number }>;
  promoCode?: mongoose.Types.ObjectId | null;
}

const cartItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, default: 1, min: 1 },
    price: { type: Number, required: true },
  },
  { _id: false },
);

const cartSchema = new Schema<ICart>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    guestId: { type: String, index: true },
    items: [cartItemSchema],
    promoCode: { type: Schema.Types.ObjectId, ref: 'PromoCode' },
  },
  { timestamps: true },
);

export const Cart: Model<ICart> = mongoose.models.Cart || mongoose.model<ICart>('Cart', cartSchema);
