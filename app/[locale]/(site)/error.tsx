'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  const t = useTranslations('Errors');
  const locale = useLocale();

  useEffect(() => console.error(error), [error]);

  return (
    <div className="container-page py-24 sm:py-32">
      <h1>{t('error_title')}</h1>
      <p className="mt-4 max-w-xl text-lg text-ink-soft">{t('error_text')}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">
          {t('retry')}
        </button>
        <Link href={`/${locale}`} className="btn btn-outline">
          {t('home')}
        </Link>
      </div>
    </div>
  );
}
