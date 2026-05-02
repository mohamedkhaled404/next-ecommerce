import { connectDB } from '@/lib/db/connect';
import { Order } from '@/lib/db/models';
import { jsonError, jsonOk } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth-request';

export async function GET(req: Request) {
  try {
    await connectDB();
    const user = requireUser(req);
    const orders = await Order.find({ user: user.sub }).sort('-createdAt');
    return jsonOk({ orders });
  } catch (e) {
    return jsonError(e);
  }
}
