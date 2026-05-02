import { connectDB } from '@/lib/db/connect';
import { Seller } from '@/lib/db/models';
import { jsonError, jsonOk } from '@/lib/server/http';
import { requireUser, requireRoles } from '@/lib/server/auth-request';

export async function GET(req: Request) {
  try {
    await connectDB();
    const u = requireUser(req);
    requireRoles(u, 'seller');
    const seller = await Seller.findOne({ user: u.sub });
    return jsonOk({ earnings: seller?.earnings || { total: 0, pending: 0 } });
  } catch (e) {
    return jsonError(e);
  }
}
