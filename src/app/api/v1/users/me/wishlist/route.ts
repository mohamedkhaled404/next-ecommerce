import { connectDB } from '@/lib/db/connect';
import { Product, User } from '@/lib/db/models';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth-request';
import { ApiError } from '@/lib/server/ApiError';
import { z } from 'zod';

const postSchema = z.object({ productId: z.string() });

export async function GET(req: Request) {
  try {
    await connectDB();
    const u = requireUser(req);
    const user = await User.findById(u.sub).populate('wishlist');
    if (!user) throw new ApiError(404, 'User not found');
    return jsonOk({ wishlist: user.wishlist });
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const u = requireUser(req);
    const { productId } = postSchema.parse(await parseJson(req));
    const product = await Product.findById(productId);
    if (!product || product.status !== 'active') throw new ApiError(404, 'Product not found');
    const user = await User.findById(u.sub);
    if (!user) throw new ApiError(404, 'User not found');
    if (!user.wishlist.some((id) => id.toString() === productId)) {
      user.wishlist.push(product._id);
      await user.save();
    }
    return jsonOk({ wishlist: user.wishlist });
  } catch (e) {
    return jsonError(e);
  }
}
