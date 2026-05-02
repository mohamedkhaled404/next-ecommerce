import { connectDB } from '@/lib/db/connect';
import { Seller, User } from '@/lib/db/models';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth-request';
import { ApiError } from '@/lib/server/ApiError';
import { z } from 'zod';

const schema = z.object({
  storeName: z.string().min(2),
  description: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    await connectDB();
    const u = requireUser(req);
    const body = schema.parse(await parseJson(req));
    const existing = await Seller.findOne({ user: u.sub });
    if (existing) return jsonOk({ seller: existing });

    const slug = body.storeName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const seller = await Seller.create({
      user: u.sub,
      storeName: body.storeName,
      slug,
      description: body.description,
      status: 'pending',
    });
    await User.updateOne({ _id: u.sub }, { role: 'seller' });
    return jsonOk({ seller }, 201);
  } catch (e) {
    return jsonError(e);
  }
}
