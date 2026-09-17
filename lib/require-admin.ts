import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/jwt';

export async function requireAdmin(): Promise<void> {
  const token = cookies().get('epuc_session')?.value;
  const isValid = await verifySessionToken(token);
  if (!isValid) throw new Error('Unauthorized');
}
