import { connectDB } from '@/lib/db/connect';
import { PromoCode } from '@/lib/db/models';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { requireUser, requireRoles } from '@/lib/server/auth-request';
import { z } from 'zod';

const createSchema = z.object({
  code: z.string().min(2),
  type: z.enum(['percent', 'fixed']),
  value: z.number().nonnegative(),
  minSubtotal: z.number().nonnegative().optional(),
  maxRedemptions: z.number().int().positive().optional(),
  startsAt: z.string().optional(),
  expiresAt: z.string().optional(),
  active: z.boolean().optional(),
});

export async function GET(req: Request) {
  try {
    await connectDB();
    const u = requireUser(req);
    requireRoles(u, 'admin');
    const promos = await PromoCode.find().sort('-createdAt');
    return jsonOk({ promos });
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const u = requireUser(req);
    requireRoles(u, 'admin');
    const raw = createSchema.parse(await parseJson(req));
    const promo = await PromoCode.create({
      ...raw,
      startsAt: raw.startsAt ? new Date(raw.startsAt) : undefined,
      expiresAt: raw.expiresAt ? new Date(raw.expiresAt) : undefined,
    });
    return jsonOk({ promo }, 201);
  } catch (e) {
    return jsonError(e);
  }
}
