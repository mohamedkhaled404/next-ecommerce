import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const addressSchema = new mongoose.Schema({
  label: String, line1: String, line2: String, city: String,
  state: String, country: String, zip: String, phone: String,
  isDefault: { type: Boolean, default: false },
}, { _id: true });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, index: true },
  phone: { type: String, index: true },
  password: { type: String, select: false },
  googleId: { type: String, index: true },
  avatar: String,
  role: { type: String, enum: ['customer', 'seller', 'admin'], default: 'customer', index: true },
  isVerified: { type: Boolean, default: false },
  isBanned:   { type: Boolean, default: false },
  deletedAt:  { type: Date, default: null },
  addresses: [addressSchema],
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  refreshTokens: [{ token: String, createdAt: { type: Date, default: Date.now } }],
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (this.isModified('password') && this.password)
    this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

export default mongoose.model('User', userSchema);
