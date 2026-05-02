import { connectDB } from '@/lib/db/connect';
import { User } from '@/lib/db/models';
import { jsonError, jsonOk } from '@/lib/server/http';
import { requireUser, requireRoles } from '@/lib/server/auth-request';

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(req: Request, ctx: Ctx) {
  try {
    await connectDB();
    const u = requireUser(req);
    requireRoles(u, 'admin');
    const { id } = await ctx.params;
    await User.updateOne({ _id: id }, { deletedAt: new Date() });
    return jsonOk({});
  } catch (e) {
    return jsonError(e);
  }
}
