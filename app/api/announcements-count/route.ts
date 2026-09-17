import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const count = await prisma.announcement.count({
      where: { createdAt: { gte: oneWeekAgo } },
    });
    return NextResponse.json(
      { count },
      { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } }
    );
  } catch {
    return NextResponse.json({ count: 0 });
  }
}
