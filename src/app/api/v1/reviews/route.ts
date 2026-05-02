import { connectDB } from '@/lib/db/connect';
import { Product, Review } from '@/lib/db/models';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth-request';
import { ApiError } from '@/lib/server/ApiError';
import { z } from 'zod';

const postSchema = z.object({
  productId: z.string(),
  rating: z.coerce.number().min(1).max(5),
  comment: z.string().max(2000).optional(),
});

export async function GET(req: Request) {
  try {
    await connectDB();
    const productId = new URL(req.url).searchParams.get('productId');
    if (!productId) throw new ApiError(400, 'productId is required');
    const reviews = await Review.find({ product: productId }).populate('user', 'name avatar').sort('-createdAt');
    return jsonOk({ reviews });
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const user = requireUser(req);
    const body = postSchema.parse(await parseJson(req));
    const product = await Product.findById(body.productId);
    if (!product || product.status !== 'active') throw new ApiError(404, 'Product not found');
    const existing = await Review.findOne({ product: body.productId, user: user.sub });
    if (existing) throw new ApiError(409, 'You already reviewed this product');
    const review = await Review.create({
      product: body.productId,
      user: user.sub,
      rating: body.rating,
      comment: body.comment,
    });
    const agg = await Review.aggregate([
      { $match: { product: product._id } },
      { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    if (agg[0]) {
      product.ratingAvg = +agg[0].avg.toFixed(2);
      product.ratingCount = agg[0].count;
      await product.save();
    }
    return jsonOk({ review }, 201);
  } catch (e) {
    return jsonError(e);
  }
}
