import 'server-only';
import { createHmac, timingSafeEqual } from 'crypto';
import { getJwtSecretKey } from '@/lib/jwt';

/** Signature d'un lien de désabonnement : personne ne peut désabonner quelqu'un d'autre. */
export function signSubscriber(id: string): string {
  return createHmac('sha256', Buffer.from(getJwtSecretKey())).update(`unsubscribe:${id}`).digest('base64url');
}

export function verifySubscriber(id: string, signature: string): boolean {
  const expected = Buffer.from(signSubscriber(id));
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
}
