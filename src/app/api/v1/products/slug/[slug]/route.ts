import { connectDB } from '@/lib/db/connect';
import { Product } from '@/lib/db/models';
import { jsonError, jsonOk } from '@/lib/server/http';
import { ApiError } from '@/lib/server/ApiError';

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    await connectDB();
    const { slug } = await ctx.params;
    const product = await Product.findOne({ slug, status: 'active' })
      .populate('category', 'name slug')
      .populate('seller', 'storeName slug');
    if (!product) throw new ApiError(404, 'Product not found');
    return jsonOk({ product });
  } catch (e) {
    return jsonError(e);
  }
}
