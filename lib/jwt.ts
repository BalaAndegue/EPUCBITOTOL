import { jwtVerify } from 'jose/jwt/verify';

export function getJwtSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || process.env.SESSION_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET (or SESSION_SECRET) is required in production');
    }
    return new TextEncoder().encode('secret-epuc-bitotol-2026-dev-only');
  }
  return new TextEncoder().encode(secret);
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  try {
    if (!token) return false;
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      algorithms: ['HS256'],
    });
    return !!payload?.role;
  } catch {
    return false;
  }
}
