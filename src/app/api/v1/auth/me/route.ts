import { connectDB } from '@/lib/db/connect';
import { User } from '@/lib/db/models';
import { jsonError, jsonOk } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth-request';
import { ApiError } from '@/lib/server/ApiError';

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
