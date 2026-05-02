import mongoose from 'mongoose';
import { ApiError } from '@/lib/server/ApiError';

const MONGODB_URI = process.env.MONGO_URI;

interface GlobalMongoose {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var _mongoose: GlobalMongoose | undefined;
}

const cached: GlobalMongoose = global._mongoose || { conn: null, promise: null };
if (!global._mongoose) global._mongoose = cached;

export async function connectDB(): Promise<typeof mongoose> {
  if (!MONGODB_URI) {
    throw new ApiError(
      503,
      'Database is not configured. Copy .env.example to .env.local and set MONGO_URI (then restart `npm run dev`).',
    );
  }
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
