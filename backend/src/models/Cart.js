import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, default: 1, min: 1 },
  price:    { type: Number, required: true }, // snapshot at add time
}, { _id: false });

const cartSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  guestId: { type: String, index: true }, // for guest checkout
  items: [cartItemSchema],
  promoCode: { type: mongoose.Schema.Types.ObjectId, ref: 'PromoCode' },
}, { timestamps: true });

export default mongoose.model('Cart', cartSchema);
