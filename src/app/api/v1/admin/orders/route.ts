import { connectDB } from '@/lib/db/connect';
import { Order } from '@/lib/db/models';
import { jsonError, jsonOk } from '@/lib/server/http';
import { requireUser, requireRoles } from '@/lib/server/auth-request';

export async function GET(req: Request) {
  try {
    await connectDB();
    const u = requireUser(req);
    requireRoles(u, 'admin');
    const orders = await Order.find().sort('-createdAt').limit(200);
    return jsonOk({ orders });
  } catch (e) {
    return jsonError(e);
  }
}
