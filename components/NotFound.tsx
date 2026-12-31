import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';

/** Page 404, dans la langue du visiteur. */
export default async function NotFound() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations('Errors')]);

  return (
    <div className="container-page py-24 sm:py-32">
      <title>{`${t('not_found_title')} | ÉPUC Nkoabang`}</title>
      <h1>{t('not_found_title')}</h1>
      <p className="mt-4 max-w-xl text-lg text-ink-soft">{t('not_found_text')}</p>
      <Link href={`/${locale}`} className="btn btn-primary mt-8">
        {t('home')}
      </Link>
    </div>
  );
}
