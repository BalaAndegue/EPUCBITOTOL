import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const WEEK = 7 * 24 * 60 * 60 * 1000;

/** Nombre d'annonces publiées depuis une semaine. */
export async function GET() {
  try {
    const count = await prisma.announcement.count({ where: { createdAt: { gte: new Date(Date.now() - WEEK) } } });
    return NextResponse.json(
      { count },
      { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } }
    );
  } catch (error) {
    console.error('Compteur d’annonces indisponible', error);
    return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  }
}
