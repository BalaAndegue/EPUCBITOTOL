import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import AnalyticsConsent from '@/components/AnalyticsConsent';
import AnnouncementBadge from '@/components/AnnouncementBadge';
import ClientMessages from '@/components/ClientMessages';
import CookieBanner from '@/components/CookieBanner';
import PWAInstaller from '@/components/PWAInstaller';
import Footer from '@/components/layout/Footer';
import Header from '@/components/layout/Header';
import { isLocale } from '@/lib/locales';
import { fixedGatherings } from '@/lib/schedule';

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // Une adresse comme /fichier.txt arrive ici avec « fichier.txt » pour langue.
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const [common, schedule] = await Promise.all([getTranslations('Common'), getTranslations('Schedule')]);

  const times = fixedGatherings.map(({ id }) => `${schedule(`${id}_when`)} ${schedule(`${id}_time` as 'sunday_time')}`);

  return (
    <ClientMessages namespaces={['Navigation', 'Newsletter', 'Cookie', 'Announcements', 'Errors']}>
      <a
        href="#contenu"
        className="btn btn-primary btn-sm absolute left-4 top-2 z-50 -translate-y-24 focus:translate-y-0"
      >
        {common('skip')}
      </a>
      <Header name={common('church')} fullName={common('church_full')} times={times} />
      <main id="contenu" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <Footer />
      <AnnouncementBadge />
      <CookieBanner />
      <AnalyticsConsent />
      <PWAInstaller />
    </ClientMessages>
  );
}
