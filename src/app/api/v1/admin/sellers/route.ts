import { connectDB } from '@/lib/db/connect';
import { Seller } from '@/lib/db/models';
import { jsonError, jsonOk } from '@/lib/server/http';
import { requireUser, requireRoles } from '@/lib/server/auth-request';

export async function GET(req: Request) {
  try {
    await connectDB();
    const u = requireUser(req);
    requireRoles(u, 'admin');
    const sellers = await Seller.find().populate('user', 'name email').sort('-createdAt');
    return jsonOk({ sellers });
  } catch (e) {
    return jsonError(e);
  }
}
