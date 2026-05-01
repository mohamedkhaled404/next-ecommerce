import User from '../models/User.js';
import Order from '../models/Order.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ deletedAt: null }).select('-password');
  res.json({ success: true, users });
});

export const banUser = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.params.id }, { isBanned: true });
  res.json({ success: true });
});

export const softDeleteUser = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.params.id }, { deletedAt: new Date() });
  res.json({ success: true });
});

export const dashboardStats = asyncHandler(async (_req, res) => {
  const [users, orders, revenueAgg] = await Promise.all([
    User.countDocuments({ deletedAt: null }),
    Order.countDocuments(),
    Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
  ]);
  res.json({ success: true, users, orders, revenue: revenueAgg[0]?.total || 0 });
});
