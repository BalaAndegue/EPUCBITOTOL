import '../globals.css';
import type { Metadata } from 'next';
import { Bitter, Source_Sans_3 } from 'next/font/google';
import { setRequestLocale } from 'next-intl/server';
import PageProgress from '@/components/PageProgress';
import { defaultLocale, isLocale, locales } from '@/lib/locales';
import { getSiteUrl } from '@/lib/site-url';

const heading = Bitter({ subsets: ['latin', 'latin-ext'], variable: '--font-heading', display: 'swap' });
const body = Source_Sans_3({ subsets: ['latin', 'latin-ext'], variable: '--font-body', display: 'swap' });

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  applicationName: 'ÉPUC Nkoabang',
  title: { template: '%s | ÉPUC Nkoabang', default: 'ÉPUC Nkoabang' },
  manifest: '/manifest.json',
  themeColor: '#4b1d7a',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icons/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/icons/icon-192x192.png',
  },
  appleWebApp: { capable: true, title: 'ÉPUC Nkoabang', statusBarStyle: 'default' },
  formatDetection: { telephone: false },
};

export default function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const locale = isLocale(params.locale) ? params.locale : defaultLocale;
  setRequestLocale(locale);

  return (
    <html lang={locale} className={`${heading.variable} ${body.variable}`}>
      <body>
        <PageProgress />
        {children}
      </body>
    </html>
  );
}
