import { connectDB } from '@/lib/db/connect';
import { Seller } from '@/lib/db/models';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { requireUser, requireRoles } from '@/lib/server/auth-request';
import { ApiError } from '@/lib/server/ApiError';
import { z } from 'zod';

const patchSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected', 'suspended']),
});

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  try {
    await connectDB();
    const u = requireUser(req);
    requireRoles(u, 'admin');
    const { id } = await ctx.params;
    const { status } = patchSchema.parse(await parseJson(req));
    const seller = await Seller.findByIdAndUpdate(id, { status }, { new: true });
    if (!seller) throw new ApiError(404, 'Seller not found');
    return jsonOk({ seller });
  } catch (e) {
    return jsonError(e);
  }
}
