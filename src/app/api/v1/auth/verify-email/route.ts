import { connectDB } from '@/lib/db/connect';
import { User } from '@/lib/db/models';
import { ApiError } from '@/lib/server/ApiError';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { z } from 'zod';

const schema = z.object({ token: z.string().min(10) });

export async function POST(req: Request) {
  try {
    await connectDB();
    const { token } = schema.parse(await parseJson(req));
    const user = await User.findOne({
      verificationToken: token,
      verificationExpires: { $gt: new Date() },
    }).select('+verificationToken +verificationExpires');
    if (!user) throw new ApiError(400, 'Invalid or expired verification token');
    user.isVerified = true;
    user.verificationToken = null;
    user.verificationExpires = null;
    await user.save();
    return jsonOk({ message: 'Email verified. You can sign in.' });
  } catch (e) {
    return jsonError(e);
  }
}
