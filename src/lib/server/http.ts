import { NextResponse } from 'next/server';
import { ApiError } from './ApiError';
import { ZodError } from 'zod';

export function jsonOk(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ success: true, ...body }, { status });
}

export function jsonError(err: unknown) {
  if (err instanceof ApiError) {
    return NextResponse.json(
      { success: false, message: err.message, details: err.details },
      { status: err.statusCode },
    );
  }
  if (err instanceof ZodError) {
    return NextResponse.json(
      { success: false, message: 'Validation failed', details: err.flatten() },
      { status: 400 },
    );
  }
  console.error(err);
  return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
}

export async function parseJson<T>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new ApiError(400, 'Invalid JSON body');
  }
}

/** Strip keys that start with $ or contain . — basic NoSQL injection hygiene */
export function sanitizeFilter(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith('$') || k.includes('.')) continue;
    out[k] = v;
  }
  return out;
}
