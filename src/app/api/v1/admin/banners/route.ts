import { connectDB } from '@/lib/db/connect';
import { Banner } from '@/lib/db/models';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { requireUser, requireRoles } from '@/lib/server/auth-request';
import { z } from 'zod';

const createSchema = z.object({
  title: z.string().optional(),
  image: z.string().optional(),
  link: z.string().optional(),
  position: z.coerce.number().optional(),
  active: z.boolean().optional(),
});

export async function GET(req: Request) {
  try {
    await connectDB();
    const u = requireUser(req);
    requireRoles(u, 'admin');
    const banners = await Banner.find().sort('position');
    return jsonOk({ banners });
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
    const banner = await Banner.create(body);
    return jsonOk({ banner }, 201);
  } catch (e) {
    return jsonError(e);
  }
}
