import { NextResponse } from 'next/server';
import { z } from 'zod';
import crypto from 'crypto';
import { connectDB } from '@/lib/db/connect';
import { User } from '@/lib/db/models';
import { ApiError } from '@/lib/server/ApiError';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { sendVerificationEmail } from '@/lib/server/email';

const schema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  phone: z
    .string()
    .optional()
    .transform((s) => (s && s.trim() ? s.trim() : undefined)),
});

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = schema.parse(await parseJson(req));
    if (await User.findOne({ email: body.email })) throw new ApiError(409, 'Email already in use');

    const verifyToken = crypto.randomBytes(24).toString('hex');
    const verifyExpires = new Date(Date.now() + 48 * 60 * 60 * 1000);

    await User.create({
      ...body,
      verificationToken: verifyToken,
      verificationExpires: verifyExpires,
    });
    await sendVerificationEmail(body.email, verifyToken);
    return jsonOk({ message: 'Registered. Check your email to verify your account.' }, 201);
  } catch (e) {
    return jsonError(e);
  }
}
