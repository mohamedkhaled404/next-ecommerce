import { connectDB } from '@/lib/db/connect';
import { Product } from '@/lib/db/models';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { requireUser, requireRoles } from '@/lib/server/auth-request';
import { requireSellerOrAdmin } from '@/lib/server/seller-context';
import { ApiError } from '@/lib/server/ApiError';
import { z } from 'zod';
import mongoose from 'mongoose';

export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q') || undefined;
    const category = searchParams.get('category') || undefined;
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const minRating = searchParams.get('minRating');
    const sort = searchParams.get('sort') || '-createdAt';
    const page = Math.max(1, Number(searchParams.get('page') || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 20)));

    const filter: Record<string, unknown> = { status: 'active' };
    if (q) filter.$text = { $search: q };
    if (category && mongoose.isValidObjectId(category)) filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {
        ...(minPrice ? { $gte: +minPrice } : {}),
        ...(maxPrice ? { $lte: +maxPrice } : {}),
      };
    }
    if (minRating) filter.ratingAvg = { $gte: +minRating };

    const [items, total] = await Promise.all([
      Product.find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('category', 'name slug')
        .populate('seller', 'storeName slug'),
      Product.countDocuments(filter),
    ]);
    return jsonOk({ items, total, page, pages: Math.ceil(total / limit) });
  } catch (e) {
    return jsonError(e);
  }
}

const createSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  price: z.number().nonnegative(),
  stock: z.coerce.number().int().nonnegative().optional().default(0),
  category: z.string(),
  seller: z.string().optional(),
  images: z.array(z.object({ url: z.string().optional(), publicId: z.string().optional() })).optional(),
  status: z.enum(['draft', 'active', 'archived']).optional(),
});

export async function POST(req: Request) {
  try {
    await connectDB();
    const user = requireUser(req);
    requireRoles(user, 'seller', 'admin');
    const body = createSchema.parse(await parseJson(req));
    const sellerDoc = await requireSellerOrAdmin(user);
    const sellerId =
      user.role === 'admin' && body.seller ? body.seller : sellerDoc?._id.toString();
    if (!sellerId) throw new ApiError(400, 'Seller is required');
    const product = await Product.create({ ...body, seller: sellerId });
    return jsonOk({ product }, 201);
  } catch (e) {
    return jsonError(e);
  }
}
