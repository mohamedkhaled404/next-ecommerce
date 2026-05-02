import { connectDB } from '@/lib/db/connect';
import { User } from '@/lib/db/models';
import { jsonError, jsonOk } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth-request';
import { ApiError } from '@/lib/server/ApiError';

type Ctx = { params: Promise<{ productId: string }> };

export async function DELETE(req: Request, ctx: Ctx) {
  try {
    await connectDB();
    const u = requireUser(req);
    const { productId } = await ctx.params;
    const user = await User.findById(u.sub);
    if (!user) throw new ApiError(404, 'User not found');
    user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
    await user.save();
    return jsonOk({ wishlist: user.wishlist });
  } catch (e) {
    return jsonError(e);
  }
}
