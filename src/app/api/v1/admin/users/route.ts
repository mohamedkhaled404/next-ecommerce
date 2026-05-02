import { connectDB } from '@/lib/db/connect';
import { User } from '@/lib/db/models';
import { jsonError, jsonOk } from '@/lib/server/http';
import { requireUser, requireRoles } from '@/lib/server/auth-request';

export async function GET(req: Request) {
  try {
    await connectDB();
    const u = requireUser(req);
    requireRoles(u, 'admin');
    const users = await User.find({ deletedAt: null }).select('-password -refreshTokens');
    return jsonOk({ users });
  } catch (e) {
    return jsonError(e);
  }
}
