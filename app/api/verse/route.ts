import { NextResponse, type NextRequest } from 'next/server';
import { formatDate } from '@/lib/dates';
import { verseOfTheDay } from '@/lib/verses';

export const dynamic = 'force-dynamic';

/** Verset du jour, en français ou en anglais (?locale=en). */
export function GET(request: NextRequest) {
  const locale = request.nextUrl.searchParams.get('locale') === 'en' ? 'en' : 'fr';
  return NextResponse.json(
    { ...verseOfTheDay(locale), date: formatDate(new Date(), locale) },
    { headers: { 'Cache-Control': 'public, s-maxage=600' } }
  );
}
