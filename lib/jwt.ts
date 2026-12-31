import { jwtVerify } from 'jose/jwt/verify';

export function getJwtSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || process.env.SESSION_SECRET;
  if (!secret) throw new Error('JWT_SECRET manquant');
  return new TextEncoder().encode(secret);
}

/** Version du mot de passe avec lequel la session a été ouverte, ou null si le jeton n'est pas valable. */
export async function verifySessionToken(token: string | undefined): Promise<string | null> {
  try {
    if (!token) return null;
    const { payload } = await jwtVerify(token, getJwtSecretKey(), { algorithms: ['HS256'] });
    return payload.role ? String(payload.version ?? 'env') : null;
  } catch {
    return null;
  }
}
