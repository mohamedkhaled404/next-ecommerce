import { connectDB } from '@/lib/db/connect';
import { User } from '@/lib/db/models';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth-request';
import { ApiError } from '@/lib/server/ApiError';
import { z } from 'zod';

const patchSchema = z
  .object({
    name: z.string().min(2).optional(),
    phone: z.string().optional(),
    paymentInfo: z
      .object({
        kind: z.enum(['card', 'paypal']).optional(),
        last4: z.string().optional(),
        brand: z.string().optional(),
        paypalEmail: z.string().email().optional(),
      })
      .optional(),
    addresses: z
      .array(
        z.object({
          _id: z.string().optional(),
          label: z.string().optional(),
          line1: z.string().optional(),
          line2: z.string().optional(),
          city: z.string().optional(),
          state: z.string().optional(),
          country: z.string().optional(),
          zip: z.string().optional(),
          phone: z.string().optional(),
          isDefault: z.boolean().optional(),
        }),
      )
      .optional(),
  })
  .strict();

export async function GET(req: Request) {
  try {
    await connectDB();
    const u = requireUser(req);
    const user = await User.findById(u.sub).select('-password -refreshTokens -verificationToken');
    if (!user) throw new ApiError(404, 'User not found');
    return jsonOk({ user: user.toObject() });
  } catch (e) {
    return jsonError(e);
  }
}

export async function PATCH(req: Request) {
  try {
    await connectDB();
    const u = requireUser(req);
    const body = patchSchema.parse(await parseJson(req));
    const user = await User.findById(u.sub);
    if (!user) throw new ApiError(404, 'User not found');
    if (body.name !== undefined) user.name = body.name;
    if (body.phone !== undefined) user.phone = body.phone;
    if (body.paymentInfo !== undefined) user.paymentInfo = body.paymentInfo as typeof user.paymentInfo;
    if (body.addresses !== undefined) user.addresses = body.addresses as typeof user.addresses;
    await user.save();
    return jsonOk({ user: user.toObject() });
  } catch (e) {
    return jsonError(e);
  }
}
