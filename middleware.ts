import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { verifySessionToken } from '@/lib/jwt';
import { defaultLocale, locales } from '@/lib/locales';

const intlMiddleware = createMiddleware({ locales, defaultLocale, localeDetection: false });

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const admin = /^\/(fr|en)\/admin(\/.*)?$/.exec(pathname);

  if (admin) {
    const [, locale, rest = ''] = admin;

    // L'administration n'existe qu'en français.
    if (locale !== 'fr') return NextResponse.redirect(new URL(`/fr/admin${rest}${search}`, request.url));

    if (rest !== '/login' && !(await verifySessionToken(request.cookies.get('epuc_session')?.value))) {
      const login = new URL('/fr/admin/login', request.url);
      if (rest) login.searchParams.set('redirect', pathname);
      const response = NextResponse.redirect(login);
      response.cookies.delete('epuc_session');
      return response;
    }
  }

  return intlMiddleware(request);
}

export const config = {
  // Tout sauf les API, les fichiers internes et les adresses avec extension (sw.js, sitemap.xml, images…).
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
