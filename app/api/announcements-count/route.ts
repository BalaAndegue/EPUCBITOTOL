import { NextResponse } from 'next/server';
import { getAnnouncements } from '@/lib/content';

export const dynamic = 'force-dynamic';

const WEEK = 7 * 24 * 60 * 60 * 1000;

/** Nombre d'annonces publiées depuis une semaine. */
export async function GET() {
  const announcements = await getAnnouncements(40);
  if (announcements === null) return NextResponse.json({ error: 'unavailable' }, { status: 503 });

  const since = Date.now() - WEEK;
  const count = announcements.filter(({ createdAt }) => createdAt.getTime() >= since).length;
  return NextResponse.json({ count }, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=600' } });
}
