import { connectDB } from '@/lib/db/connect';
import { Category } from '@/lib/db/models';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { requireUser, requireRoles } from '@/lib/server/auth-request';
import { z } from 'zod';

const createSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  parent: z.string().nullable().optional(),
  image: z.string().optional(),
});

export async function GET(req: Request) {
  try {
    await connectDB();
    const u = requireUser(req);
    requireRoles(u, 'admin');
    const categories = await Category.find().sort('name');
    return jsonOk({ categories });
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const u = requireUser(req);
    requireRoles(u, 'admin');
    const body = createSchema.parse(await parseJson(req));
    const category = await Category.create(body);
    return jsonOk({ category }, 201);
  } catch (e) {
    return jsonError(e);
  }
}
