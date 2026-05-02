import { connectDB } from '@/lib/db/connect';
import { Order, Seller } from '@/lib/db/models';
import { jsonError, jsonOk } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth-request';
import { ApiError } from '@/lib/server/ApiError';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, ctx: Ctx) {
  try {
    await connectDB();
    const user = requireUser(req);
    const { id } = await ctx.params;
    const order = await Order.findById(id);
    if (!order) throw new ApiError(404, 'Order not found');

    if (user.role === 'admin') {
      return jsonOk({ order });
    }
    if (order.user?.toString() === user.sub) {
      return jsonOk({ order });
    }
    if (user.role === 'seller') {
      const seller = await Seller.findOne({ user: user.sub });
      if (!seller) throw new ApiError(403, 'Forbidden');
      const owns = order.items.some((i) => i.seller.toString() === seller._id.toString());
      if (!owns) throw new ApiError(403, 'Forbidden');
      return jsonOk({ order });
    }
    throw new ApiError(403, 'Forbidden');
  } catch (e) {
    return jsonError(e);
  }
}
