import { connectDB } from '@/lib/db/connect';
import { Order, User } from '@/lib/db/models';
import { jsonError, jsonOk } from '@/lib/server/http';
import { requireUser, requireRoles } from '@/lib/server/auth-request';

export async function GET(req: Request) {
  try {
    await connectDB();
    const u = requireUser(req);
    requireRoles(u, 'admin');
    const [users, orders, revenueAgg] = await Promise.all([
      User.countDocuments({ deletedAt: null }),
      Order.countDocuments(),
      Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    ]);
    return jsonOk({ users, orders, revenue: revenueAgg[0]?.total || 0 });
  } catch (e) {
    return jsonError(e);
  }
}
