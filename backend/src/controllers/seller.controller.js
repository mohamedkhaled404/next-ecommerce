import Seller from '../models/Seller.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

export const registerSeller = asyncHandler(async (req, res) => {
  const { storeName, description } = req.body;
  const existing = await Seller.findOne({ user: req.user.sub });
  if (existing) return res.json({ success: true, seller: existing });

  const slug = storeName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const seller = await Seller.create({ user: req.user.sub, storeName, slug, description });
  await User.updateOne({ _id: req.user.sub }, { role: 'seller' });
  res.status(201).json({ success: true, seller });
});

export const sellerOrders = asyncHandler(async (req, res) => {
  const seller = await Seller.findOne({ user: req.user.sub });
  if (!seller) throw new ApiError(404, 'Seller profile not found');
  const orders = await Order.find({ 'items.seller': seller._id }).sort('-createdAt');
  res.json({ success: true, orders });
});

export const sellerEarnings = asyncHandler(async (req, res) => {
  const seller = await Seller.findOne({ user: req.user.sub });
  res.json({ success: true, earnings: seller?.earnings || { total: 0, pending: 0 } });
});
