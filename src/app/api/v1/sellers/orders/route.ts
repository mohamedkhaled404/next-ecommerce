import { connectDB } from '@/lib/db/connect';
import { Order, Seller } from '@/lib/db/models';
import { jsonError, jsonOk } from '@/lib/server/http';
import { requireUser, requireRoles } from '@/lib/server/auth-request';
import { ApiError } from '@/lib/server/ApiError';

export async function GET(req: Request) {
  try {
    await connectDB();
    const u = requireUser(req);
    requireRoles(u, 'seller');
    const seller = await Seller.findOne({ user: u.sub });
    if (!seller) throw new ApiError(404, 'Seller profile not found');
    const orders = await Order.find({ 'items.seller': seller._id }).sort('-createdAt');
    return jsonOk({ orders });
  } catch (e) {
    return jsonError(e);
  }
}
