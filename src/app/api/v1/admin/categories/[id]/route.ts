import { connectDB } from '@/lib/db/connect';
import { Category } from '@/lib/db/models';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { requireUser, requireRoles } from '@/lib/server/auth-request';
import { ApiError } from '@/lib/server/ApiError';
import { z } from 'zod';

const patchSchema = z
  .object({
    name: z.string().optional(),
    slug: z.string().optional(),
    parent: z.string().nullable().optional(),
    image: z.string().optional(),
  })
  .strict();

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  try {
    await connectDB();
    const u = requireUser(req);
    requireRoles(u, 'admin');
    const { id } = await ctx.params;
    const body = patchSchema.parse(await parseJson(req));
    const category = await Category.findByIdAndUpdate(id, body, { new: true });
    if (!category) throw new ApiError(404, 'Category not found');
    return jsonOk({ category });
  } catch (e) {
    return jsonError(e);
  }
}

export async function DELETE(req: Request, ctx: Ctx) {
  try {
    await connectDB();
    const u = requireUser(req);
    requireRoles(u, 'admin');
    const { id } = await ctx.params;
    await Category.deleteOne({ _id: id });
    return jsonOk({});
  } catch (e) {
    return jsonError(e);
  }
}
