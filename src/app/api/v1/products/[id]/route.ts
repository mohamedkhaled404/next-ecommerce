import { connectDB } from '@/lib/db/connect';
import { Product } from '@/lib/db/models';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { requireUser, requireRoles } from '@/lib/server/auth-request';
import { requireSellerOrAdmin } from '@/lib/server/seller-context';
import { ApiError } from '@/lib/server/ApiError';
import { z } from 'zod';

const patchSchema = z
  .object({
    title: z.string().optional(),
    slug: z.string().optional(),
    description: z.string().optional(),
    price: z.number().nonnegative().optional(),
    compareAtPrice: z.number().nonnegative().optional(),
    stock: z.number().int().nonnegative().optional(),
    category: z.string().optional(),
    status: z.enum(['draft', 'active', 'archived']).optional(),
    images: z.array(z.object({ url: z.string().optional(), publicId: z.string().optional() })).optional(),
    currency: z.string().optional(),
    sku: z.string().optional(),
  })
  .strict();

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  try {
    await connectDB();
    const user = requireUser(req);
    requireRoles(user, 'seller', 'admin');
    const { id } = await ctx.params;
    const body = patchSchema.parse(await parseJson(req));
    const filter: Record<string, unknown> = { _id: id };
    const sellerDoc = await requireSellerOrAdmin(user);
    if (user.role !== 'admin' && sellerDoc) filter.seller = sellerDoc._id;
    const product = await Product.findOneAndUpdate(filter, body, { new: true });
    if (!product) throw new ApiError(404, 'Product not found');
    return jsonOk({ product });
  } catch (e) {
    return jsonError(e);
  }
}

export async function DELETE(req: Request, ctx: Ctx) {
  try {
    await connectDB();
    const user = requireUser(req);
    requireRoles(user, 'seller', 'admin');
    const { id } = await ctx.params;
    const filter: Record<string, unknown> = { _id: id };
    const sellerDoc = await requireSellerOrAdmin(user);
    if (user.role !== 'admin' && sellerDoc) filter.seller = sellerDoc._id;
    const product = await Product.findOneAndUpdate(filter, { status: 'archived' }, { new: true });
    if (!product) throw new ApiError(404, 'Product not found');
    return jsonOk({});
  } catch (e) {
    return jsonError(e);
  }
}
