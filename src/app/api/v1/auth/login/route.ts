import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db/connect';
import { User } from '@/lib/db/models';
import { ApiError } from '@/lib/server/ApiError';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { issueTokens, userPublic } from '@/lib/server/auth-tokens';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = schema.parse(await parseJson(req));
    const user = await User.findOne({
      email: body.email,
      isBanned: false,
      deletedAt: null,
    }).select('+password');
    if (!user || !(await user.comparePassword(body.password))) {
      throw new ApiError(401, 'Invalid credentials');
    }
    const cookieRes = new NextResponse(null);
    const { accessToken } = await issueTokens(user, cookieRes);
    return NextResponse.json(
      { success: true, accessToken, user: userPublic(user) },
      { headers: cookieRes.headers },
    );
  } catch (e) {
    return jsonError(e);
  }
}
