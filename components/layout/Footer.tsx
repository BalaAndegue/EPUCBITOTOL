import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import BrandMark, { type BrandId } from '@/components/BrandMark';
import CookieSettingsButton from '@/components/CookieSettingsButton';
import NewsletterForm from '@/components/NewsletterForm';
import PaymentMarks from '@/components/PaymentMarks';
import { church, socialPages } from '@/lib/site-config';
import { getWhatsAppGroupHref } from '@/lib/site-links';
import { fixedGatherings } from '@/lib/schedule';

const pages = [
  { key: 'home', path: '' },
  { key: 'activities', path: '/activities' },
  { key: 'lessons', path: '/sunday-school' },
  { key: 'messages', path: '/messages' },
  { key: 'announcements', path: '/announcements' },
  { key: 'bibles', path: '/bibles' },
  { key: 'about', path: '/about' },
  { key: 'community', path: '/community' },
  { key: 'network', path: '/network' },
  { key: 'contact', path: '/contact' },
  { key: 'donate', path: '/donate' },
  { key: 'marketplace', path: '/marketplace' },
] as const;

export default async function Footer() {
  const [locale, t, nav, common, access, schedule] = await Promise.all([
    getLocale(),
    getTranslations('Footer'),
    getTranslations('Navigation'),
    getTranslations('Common'),
    getTranslations('Access'),
    getTranslations('Schedule'),
  ]);

  const social = [
    ...socialPages.flatMap(({ name, url }) => (url ? [{ name, url }] : [])),
    { name: 'WhatsApp', url: getWhatsAppGroupHref() },
  ];
  const link = 'hover:underline hover:decoration-gold hover:decoration-2 hover:underline-offset-4';

  return (
    <footer className="on-dark border-t-4 border-gold bg-ink text-white">
      <div className="container-page grid gap-x-10 gap-y-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1.35fr]">
        <div>
          <p className="font-heading text-xl font-bold">{common('church')}</p>
          <p className="mt-1">{common('church_full')}</p>
          <address className="mt-4 not-italic text-white/80">
            {access('address')}
            <br />
            {access('landmark')}
            <br />
            {access('city')}
          </address>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
            {social.map(({ name, url }) => (
              <li key={name}>
                <a href={url} target="_blank" rel="noopener noreferrer" className={`flex min-h-[2.25rem] items-center gap-2 ${link}`}>
                  <BrandMark brand={name.toLowerCase() as BrandId} size={22} />
                  {name}
                </a>
              </li>
            ))}
          </ul>
          <Link href={`/${locale}/donate`} className={`mt-6 block font-bold text-gold ${link}`}>
            {nav('donate')}
          </Link>
          <PaymentMarks size={36} className="mt-3 gap-x-5 font-normal" />
        </div>

        <div>
          <h2 className="font-sans text-base font-bold tracking-normal text-gold">{t('schedule_title')}</h2>
          <ul className="mt-3 space-y-3">
            {fixedGatherings.map(({ id }) => (
              <li key={id}>
                {schedule(`${id}_name`)}
                <span className="block text-white/80">
                  {schedule(`${id}_when`)}, {schedule(`${id}_time` as 'sunday_time')}
                </span>
              </li>
            ))}
          </ul>

          <h2 className="mt-8 font-sans text-base font-bold tracking-normal text-gold">{t('contact_title')}</h2>
          <ul className="mt-3 space-y-2">
            {church.phones.slice(0, 2).map(({ display, tel }) => (
              <li key={tel}>
                <a href={`tel:${tel}`} className={link}>
                  {display}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${church.emails[0]}`} className={`break-words ${link}`}>
                {church.emails[0]}
              </a>
            </li>
          </ul>
        </div>

        <nav aria-label={t('pages_title')}>
          <h2 className="font-sans text-base font-bold tracking-normal text-gold">{t('pages_title')}</h2>
          <ul className="mt-3 space-y-2">
            {pages.map(({ key, path }) => (
              <li key={key}>
                <Link href={`/${locale}${path}`} className={link}>
                  {nav(key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <NewsletterForm />
      </div>

      <div className="border-t border-white/20">
        <div className="container-page flex flex-wrap gap-x-6 gap-y-2 py-5 text-[0.9375rem] text-white/80">
          <p className="mr-auto">{t('registration', { number: church.registration })}</p>
          <Link href={`/${locale}/privacy`} className={link}>
            {t('privacy')}
          </Link>
          <Link href={`/${locale}/legal`} className={link}>
            {t('legal')}
          </Link>
          <CookieSettingsButton label={t('cookies')} className={link} />
        </div>
      </div>
    </footer>
  );
}
