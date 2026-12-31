import { jwtVerify } from 'jose/jwt/verify';

export function getJwtSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || process.env.SESSION_SECRET;
  if (!secret) throw new Error('JWT_SECRET manquant');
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
