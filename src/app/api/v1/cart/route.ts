import { connectDB } from '@/lib/db/connect';
import { Cart } from '@/lib/db/models';
import { jsonError, jsonOk } from '@/lib/server/http';
import { ApiError } from '@/lib/server/ApiError';
import { getOptionalUser } from '@/lib/server/auth-request';

async function getOrCreateCart(req: Request) {
  const user = getOptionalUser(req);
  const guestId = req.headers.get('x-guest-id') || undefined;
  const key = user ? { user: user.sub } : { guestId };
  if (!key.user && !guestId) throw new ApiError(400, 'Missing guest id');
  let cart = await Cart.findOne(key);
  if (!cart) cart = await Cart.create(key);
  return cart;
}

export async function GET(req: Request) {
  try {
    await connectDB();
    const cart = await (await getOrCreateCart(req)).populate('items.product');
    return jsonOk({ cart });
  } catch (e) {
    return jsonError(e);
  }
}
