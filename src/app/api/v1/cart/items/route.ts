import { connectDB } from '@/lib/db/connect';
import { Cart, Product } from '@/lib/db/models';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { ApiError } from '@/lib/server/ApiError';
import { getOptionalUser } from '@/lib/server/auth-request';
import { z } from 'zod';

const schema = z.object({
  productId: z.string(),
  quantity: z.coerce.number().int().positive().optional().default(1),
});

async function getOrCreateCart(req: Request) {
  const user = getOptionalUser(req);
  const guestId = req.headers.get('x-guest-id') || undefined;
  const key = user ? { user: user.sub } : { guestId };
  if (!key.user && !guestId) throw new ApiError(400, 'Missing guest id');
  let cart = await Cart.findOne(key);
  if (!cart) cart = await Cart.create(key);
  return cart;
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const { productId, quantity } = schema.parse(await parseJson(req));
    const product = await Product.findById(productId);
    if (!product || product.status !== 'active') throw new ApiError(404, 'Product unavailable');
    if (product.stock < quantity) throw new ApiError(400, 'Insufficient stock');
    const cart = await getOrCreateCart(req);
    const existing = cart.items.find((i) => i.product.toString() === productId);
    if (existing) {
      const nextQty = existing.quantity + quantity;
      if (product.stock < nextQty) throw new ApiError(400, 'Insufficient stock');
      existing.quantity = nextQty;
    } else cart.items.push({ product: product._id, quantity, price: product.price });
    await cart.save();
    return jsonOk({ cart });
  } catch (e) {
    return jsonError(e);
  }
}
