import { afterEach, describe, expect, it, vi } from 'vitest';
import ApiError from '../src/utils/ApiError.js';
import { errorHandler, notFound } from '../src/middlewares/error.js';
import { signAccess, signRefresh, verifyAccess, verifyRefresh } from '../src/utils/tokens.js';

const envSnapshot = { ...process.env };

afterEach(() => {
  process.env = { ...envSnapshot };
  vi.restoreAllMocks();
});

describe('ApiError', () => {
  it('keeps status code and details on the error instance', () => {
    const err = new ApiError(422, 'Invalid payload', { field: 'email' });

    expect(err.message).toBe('Invalid payload');
    expect(err.statusCode).toBe(422);
    expect(err.details).toEqual({ field: 'email' });
  });
});

describe('error middleware', () => {
  it('creates a 404 error for unknown routes', () => {
    const next = vi.fn();

    notFound({ originalUrl: '/missing' }, {}, next);

    expect(next).toHaveBeenCalledWith(expect.objectContaining({
      message: 'Not found: /missing',
      statusCode: 404,
    }));
  });

  it('sends a consistent JSON error response', () => {
    const status = vi.fn().mockReturnThis();
    const json = vi.fn();

    errorHandler(new ApiError(400, 'Bad request', { code: 'BAD_INPUT' }), {}, { status, json }, vi.fn());

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({
      success: false,
      message: 'Bad request',
      details: { code: 'BAD_INPUT' },
    });
  });
});

describe('token utilities', () => {
  it('signs and verifies access and refresh tokens', () => {
    process.env.JWT_ACCESS_SECRET = 'access-secret';
    process.env.JWT_REFRESH_SECRET = 'refresh-secret';
    process.env.JWT_ACCESS_EXPIRES = '15m';
    process.env.JWT_REFRESH_EXPIRES = '7d';

    const payload = { sub: 'user-id', role: 'customer' };
    const accessToken = signAccess(payload);
    const refreshToken = signRefresh(payload);

    expect(verifyAccess(accessToken)).toMatchObject(payload);
    expect(verifyRefresh(refreshToken)).toMatchObject(payload);
  });
});
