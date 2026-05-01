import Seller from '../models/Seller.js';
import Order from '../models/Order.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

export const registerSeller = asyncHandler(async (req, res) => {
  const { storeName, description } = req.body;
  const slug = storeName.toLowerCase().replace(/\s+/g, '-');
  const seller = await Seller.create({ user: req.user.sub, storeName, slug, description });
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
