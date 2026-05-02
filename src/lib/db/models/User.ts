import mongoose, { Schema, type Document, type Model } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  name: string;
  email: string;
  phone?: string;
  password?: string;
  googleId?: string;
  avatar?: string;
  role: 'customer' | 'seller' | 'admin';
  isVerified: boolean;
  isBanned: boolean;
  deletedAt: Date | null;
  addresses: Array<{
    label?: string;
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    country?: string;
    zip?: string;
    phone?: string;
    isDefault?: boolean;
  }>;
  wishlist: mongoose.Types.ObjectId[];
  refreshTokens: Array<{ token: string; createdAt: Date }>;
  verificationToken?: string | null;
  verificationExpires?: Date | null;
  paymentInfo?: {
    kind?: 'card' | 'paypal';
    last4?: string;
    brand?: string;
    paypalEmail?: string;
  };
  comparePassword(plain: string): Promise<boolean>;
}

const addressSchema = new Schema(
  {
    label: String,
    line1: String,
    line2: String,
    city: String,
    state: String,
    country: String,
    zip: String,
    phone: String,
    isDefault: { type: Boolean, default: false },
  },
  { _id: true },
);

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    phone: { type: String, index: true },
    password: { type: String, select: false },
    googleId: { type: String, index: true },
    avatar: String,
    role: { type: String, enum: ['customer', 'seller', 'admin'], default: 'customer', index: true },
    isVerified: { type: Boolean, default: false },
    isBanned: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
    addresses: [addressSchema],
    wishlist: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    refreshTokens: [{ token: String, createdAt: { type: Date, default: Date.now } }],
    verificationToken: { type: String, select: false, index: true },
    verificationExpires: { type: Date, select: false },
    paymentInfo: {
      kind: { type: String, enum: ['card', 'paypal'] },
      last4: String,
      brand: String,
      paypalEmail: String,
    },
  },
  { timestamps: true },
);

userSchema.pre('save', async function (next) {
  if (this.isModified('password') && this.password) {
    this.password = await bcrypt.hash(this.password, 12);
  }
  next();
});

userSchema.methods.comparePassword = function (plain: string) {
  return bcrypt.compare(plain, this.password as string);
};

export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', userSchema);
