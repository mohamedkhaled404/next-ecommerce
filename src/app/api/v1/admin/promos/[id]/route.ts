import { connectDB } from '@/lib/db/connect';
import { PromoCode } from '@/lib/db/models';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { requireUser, requireRoles } from '@/lib/server/auth-request';
import { ApiError } from '@/lib/server/ApiError';
import { z } from 'zod';

const patchSchema = z
  .object({
    code: z.string().optional(),
    type: z.enum(['percent', 'fixed']).optional(),
    value: z.number().nonnegative().optional(),
    minSubtotal: z.number().nonnegative().optional(),
    maxRedemptions: z.number().int().positive().nullable().optional(),
    startsAt: z.string().nullable().optional(),
    expiresAt: z.string().nullable().optional(),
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
    const raw = patchSchema.parse(await parseJson(req));
    const body: Record<string, unknown> = { ...raw };
    if (raw.startsAt === null) body.startsAt = null;
    else if (raw.startsAt) body.startsAt = new Date(raw.startsAt);
    else delete body.startsAt;
    if (raw.expiresAt === null) body.expiresAt = null;
    else if (raw.expiresAt) body.expiresAt = new Date(raw.expiresAt);
    else delete body.expiresAt;
    const promo = await PromoCode.findByIdAndUpdate(id, body, { new: true });
    if (!promo) throw new ApiError(404, 'Promo not found');
    return jsonOk({ promo });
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
    await PromoCode.deleteOne({ _id: id });
    return jsonOk({});
  } catch (e) {
    return jsonError(e);
  }
}
