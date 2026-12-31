'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import Icon from '@/components/Icon';

const DISMISSED = 'epuc_announcements_hidden';

/** Raccourci vers les annonces, affiché seulement s'il y en a de nouvelles cette semaine. */
export default function AnnouncementBadge() {
  const t = useTranslations('Announcements');
  const locale = useLocale();
  const pathname = usePathname();
  const [count, setCount] = useState(0);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(DISMISSED)) return;
    } catch {
      // Stockage bloqué : le raccourci reste simplement visible.
    }
    fetch('/api/announcements-count')
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setCount(Number(data?.count) || 0))
      .catch(() => undefined);
  }, []);

  if (count === 0 || pathname.endsWith('/announcements')) return null;

  const dismiss = () => {
    setCount(0);
    try {
      sessionStorage.setItem(DISMISSED, '1');
    } catch {
      // Rien à faire : il reviendra à la prochaine page.
    }
  };

  return (
    <aside
      aria-label={t('title')}
      className="on-dark fixed bottom-4 right-4 z-30 flex rounded-lg border-l-4 border-gold bg-ink text-white sm:bottom-6 sm:right-6"
    >
      <Link href={`/${locale}/announcements`} className="flex min-h-[3rem] items-center px-4 font-semibold hover:underline">
        {t('badge', { count })}
      </Link>
      <button
        type="button"
        onClick={dismiss}
        aria-label={t('dismiss')}
        className="flex w-12 items-center justify-center border-l border-white/25"
      >
        <Icon name="close" className="h-4 w-4" />
      </button>
    </aside>
  );
}
