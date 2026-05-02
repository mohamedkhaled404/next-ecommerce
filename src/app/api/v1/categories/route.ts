import { connectDB } from '@/lib/db/connect';
import { Category } from '@/lib/db/models';
import { jsonError, jsonOk } from '@/lib/server/http';

export async function GET() {
  try {
    await connectDB();
    const categories = await Category.find().sort('name');
    return jsonOk({ categories });
  } catch (e) {
    return jsonError(e);
  }
}
