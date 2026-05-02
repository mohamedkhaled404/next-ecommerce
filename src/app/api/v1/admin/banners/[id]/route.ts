import { connectDB } from '@/lib/db/connect';
import { Banner } from '@/lib/db/models';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { requireUser, requireRoles } from '@/lib/server/auth-request';
import { ApiError } from '@/lib/server/ApiError';
import { z } from 'zod';

const patchSchema = z
  .object({
    title: z.string().optional(),
    image: z.string().optional(),
    link: z.string().optional(),
    position: z.coerce.number().optional(),
    active: z.boolean().optional(),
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
    const banner = await Banner.findByIdAndUpdate(id, body, { new: true });
    if (!banner) throw new ApiError(404, 'Banner not found');
    return jsonOk({ banner });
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
    await Banner.deleteOne({ _id: id });
    return jsonOk({});
  } catch (e) {
    return jsonError(e);
  }
}
