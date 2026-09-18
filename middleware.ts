import createMiddleware from 'next-intl/middleware';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifySessionToken } from '@/lib/jwt';

const intlMiddleware = createMiddleware({
    locales: ['fr', 'en'],
    defaultLocale: 'fr',
    localeDetection: false,
});

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    if (pathname.includes('/admin') && !pathname.includes('/admin/login')) {
        const sessionCookie = request.cookies.get('epuc_session')?.value;
        const locale = pathname.split('/')[1] || 'fr';
        const loginUrl = new URL(`/${locale}/admin/login`, request.url);
        loginUrl.searchParams.set('redirect', pathname);

        if (!sessionCookie) {
            return NextResponse.redirect(loginUrl);
        }

        const valid = await verifySessionToken(sessionCookie);
        if (!valid) {
            const response = NextResponse.redirect(loginUrl);
            response.cookies.delete('epuc_session');
            return response;
        }
    }

    return intlMiddleware(request);
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico|manifest.json|robots.txt|site/|documents/|icons/|uploads/|.*\\.(?:jpg|jpeg|png|ico|svg|webp|gif|woff2?|docx|json|txt|webmanifest)).*)',
    ],
};
