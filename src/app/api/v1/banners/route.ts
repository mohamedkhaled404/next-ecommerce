import { connectDB } from '@/lib/db/connect';
import { Banner } from '@/lib/db/models';
import { jsonError, jsonOk } from '@/lib/server/http';

export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const activeOnly = searchParams.get('active') !== '0';
    const filter = activeOnly ? { active: true } : {};
    const banners = await Banner.find(filter).sort('position');
    return jsonOk({ banners });
  } catch (e) {
    return jsonError(e);
  }
}
