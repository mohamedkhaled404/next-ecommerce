import { connectDB } from '@/lib/db/connect';
import { Order, Seller } from '@/lib/db/models';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { requireUser, requireRoles } from '@/lib/server/auth-request';
import { ApiError } from '@/lib/server/ApiError';
import { sendOrderStatusEmail } from '@/lib/server/email';
import { z } from 'zod';

const schema = z.object({
  status: z.enum(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned']),
  trackingNumber: z.string().optional(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  try {
    await connectDB();
    const user = requireUser(req);
    requireRoles(user, 'admin', 'seller');
    const { id } = await ctx.params;
    const body = schema.parse(await parseJson(req));
    const order = await Order.findById(id);
    if (!order) throw new ApiError(404, 'Order not found');

    if (user.role === 'seller') {
      const seller = await Seller.findOne({ user: user.sub });
      if (!seller) throw new ApiError(403, 'Forbidden');
      const owns = order.items.some((i) => i.seller.toString() === seller._id.toString());
      if (!owns) throw new ApiError(403, 'Forbidden');
    }

    const prevStatus = order.status;
    order.status = body.status;
    if (body.trackingNumber) order.trackingNumber = body.trackingNumber;
    await order.save();

    if (prevStatus !== order.status || body.trackingNumber) {
      await sendOrderStatusEmail(order.email, {
        orderNumber: order.orderNumber,
        status: order.status,
        trackingNumber: order.trackingNumber,
      });
    }

    return jsonOk({ order });
  } catch (e) {
    return jsonError(e);
  }
}
