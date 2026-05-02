import { connectDB } from '@/lib/db/connect';
import { Cart, Product } from '@/lib/db/models';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { ApiError } from '@/lib/server/ApiError';
import { getOptionalUser } from '@/lib/server/auth-request';
import { z } from 'zod';

const bodySchema = z.object({ quantity: z.coerce.number().int() });

async function getOrCreateCart(req: Request) {
  const user = getOptionalUser(req);
  const guestId = req.headers.get('x-guest-id') || undefined;
  const key = user ? { user: user.sub } : { guestId };
  if (!key.user && !guestId) throw new ApiError(400, 'Missing guest id');
  let cart = await Cart.findOne(key);
  if (!cart) cart = await Cart.create(key);
  return cart;
}

type Ctx = { params: Promise<{ productId: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  try {
    await connectDB();
    const { productId } = await ctx.params;
    const { quantity } = bodySchema.parse(await parseJson(req));
    const cart = await getOrCreateCart(req);
    const item = cart.items.find((i) => i.product.toString() === productId);
    if (!item) throw new ApiError(404, 'Item not in cart');
    if (quantity <= 0) {
      cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    } else {
      const product = await Product.findById(productId);
      if (!product || product.stock < quantity) throw new ApiError(400, 'Insufficient stock');
      item.quantity = quantity;
    }
    await cart.save();
    return jsonOk({ cart });
  } catch (e) {
    return jsonError(e);
  }
}

export async function DELETE(req: Request, ctx: Ctx) {
  try {
    await connectDB();
    const { productId } = await ctx.params;
    const cart = await getOrCreateCart(req);
    cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    await cart.save();
    return jsonOk({ cart });
  } catch (e) {
    return jsonError(e);
  }
}
