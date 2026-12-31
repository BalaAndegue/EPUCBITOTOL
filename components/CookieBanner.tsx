'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { CONSENT_OPEN, saveConsent, useConsent } from '@/lib/consent';

export default function CookieBanner() {
  const t = useTranslations('Cookie');
  const locale = useLocale();
  const consent = useConsent();
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(CONSENT_OPEN, open);
    return () => window.removeEventListener(CONSENT_OPEN, open);
  }, []);

  if (consent !== null && !reopened) return null;

  const choose = (analytics: boolean) => {
    saveConsent(analytics);
    setReopened(false);
  };

  return (
    <section
      aria-labelledby="mesure-audience"
      className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-brand bg-white pb-[env(safe-area-inset-bottom)]"
    >
      <div className="container-page flex flex-col gap-4 py-4 md:flex-row md:items-center">
        <div className="flex-1">
          <h2 id="mesure-audience" className="font-sans text-base font-bold tracking-normal">
            {t('title')}
          </h2>
          <p className="text-base text-ink-soft">
            {t('desc')}{' '}
            <Link href={`/${locale}/privacy`} className="link">
              {t('more')}
            </Link>
          </p>
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={() => choose(false)} className="btn btn-outline btn-sm flex-1">
            {t('decline')}
          </button>
          <button type="button" onClick={() => choose(true)} className="btn btn-outline btn-sm flex-1">
            {t('accept')}
          </button>
        </div>
      </div>
    </section>
  );
}
