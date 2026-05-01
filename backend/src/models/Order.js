import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  seller:   { type: mongoose.Schema.Types.ObjectId, ref: 'Seller', required: true },
  title:    String,
  image:    String,
  price:    Number,
  quantity: Number,
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true, index: true },
  user:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // null for guest
  email: { type: String, required: true },
  items: [orderItemSchema],
  shippingAddress: {
    name: String, line1: String, line2: String, city: String,
    state: String, country: String, zip: String, phone: String,
  },
  subtotal:  Number,
  discount:  { type: Number, default: 0 },
  shipping:  { type: Number, default: 0 },
  tax:       { type: Number, default: 0 },
  total:     Number,
  currency:  { type: String, default: 'USD' },
  paymentMethod: { type: String, enum: ['stripe', 'paypal', 'cod'], required: true },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending', index: true },
  status: { type: String, enum: ['pending','confirmed','shipped','delivered','cancelled','returned'], default: 'pending', index: true },
  trackingNumber: String,
  stripePaymentIntentId: String,
  promoCode: { type: mongoose.Schema.Types.ObjectId, ref: 'PromoCode' },
}, { timestamps: true });

orderSchema.pre('save', function(next) {
  if (!this.orderNumber) this.orderNumber = 'ORD-' + Date.now().toString(36).toUpperCase();
  next();
});

export default mongoose.model('Order', orderSchema);
