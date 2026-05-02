import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IOrder extends Document {
  orderNumber?: string;
  user?: mongoose.Types.ObjectId | null;
  email: string;
  items: Array<{
    product: mongoose.Types.ObjectId;
    seller: mongoose.Types.ObjectId;
    title?: string;
    image?: string;
    price: number;
    quantity: number;
  }>;
  shippingAddress: Record<string, string | undefined>;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  currency: string;
  paymentMethod: 'stripe' | 'paypal' | 'cod';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
  trackingNumber?: string;
  stripePaymentIntentId?: string;
  promoCode?: mongoose.Types.ObjectId | null;
}

const orderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    seller: { type: Schema.Types.ObjectId, ref: 'Seller', required: true },
    title: String,
    image: String,
    price: Number,
    quantity: Number,
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    email: { type: String, required: true },
    items: [orderItemSchema],
    shippingAddress: {
      name: String,
      line1: String,
      line2: String,
      city: String,
      state: String,
      country: String,
      zip: String,
      phone: String,
    },
    subtotal: Number,
    discount: { type: Number, default: 0 },
    shipping: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    total: Number,
    currency: { type: String, default: 'USD' },
    paymentMethod: { type: String, enum: ['stripe', 'paypal', 'cod'], required: true },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned'],
      default: 'pending',
      index: true,
    },
    trackingNumber: String,
    stripePaymentIntentId: String,
    promoCode: { type: Schema.Types.ObjectId, ref: 'PromoCode' },
  },
  { timestamps: true },
);

orderSchema.pre('save', function (next) {
  if (!this.orderNumber) this.orderNumber = 'ORD-' + Date.now().toString(36).toUpperCase();
  next();
});

export const Order: Model<IOrder> = mongoose.models.Order || mongoose.model<IOrder>('Order', orderSchema);
