'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import ChurchLogo from '@/components/ChurchLogo';
import Icon from '@/components/Icon';
import { usePageState } from '@/lib/use-page-state';
import { locales } from '@/lib/locales';

const pages = [
  { key: 'activities', path: '/activities' },
  { key: 'lessons', path: '/sunday-school' },
  { key: 'messages', path: '/messages' },
  { key: 'announcements', path: '/announcements' },
  { key: 'bibles', path: '/bibles' },
  { key: 'about', path: '/about' },
  { key: 'contact', path: '/contact' },
] as const;

/** Affichées dans le menu du téléphone et au bas de chaque page. */
const morePages = [
  { key: 'community', path: '/community' },
  { key: 'network', path: '/network' },
] as const;

type Props = { name: string; fullName: string; times: string[] };

export default function Header({ name, fullName, times }: Props) {
  const t = useTranslations('Navigation');
  const locale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = usePageState();
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  const href = (path: string) => `/${locale}${path}`;
  const current = (path: string) => (pathname.startsWith(href(path)) ? 'page' : undefined);

  const languages = (
    <div className="flex" role="group" aria-label={t('language')}>
      {locales.map((code) => (
        <Link
          key={code}
          href={pathname.replace(/^\/[a-z]{2}(?=\/|$)/, `/${code}`)}
          hrefLang={code}
          lang={code}
          aria-current={code === locale ? 'true' : undefined}
          className="flex min-h-[2.5rem] min-w-[2.75rem] items-center justify-center border-b-[3px] border-transparent font-semibold hover:underline aria-[current]:border-gold"
        >
          {code.toUpperCase()}
          <span className="sr-only"> {code === 'fr' ? 'Français' : 'English'}</span>
        </Link>
      ))}
    </div>
  );

  // « contents » : la barre blanche reste collée en haut pendant tout le défilement de la page.
  return (
    <header className="contents">
      <div className="on-dark bg-ink text-white">
        <div className="container-page flex items-center justify-between gap-4 text-[0.9375rem]">
          <p className="truncate">
            {times.map((time, index) => (
              <span key={time} className={index > 0 ? 'ml-5 hidden sm:inline' : undefined}>
                {time}
              </span>
            ))}
          </p>
          <div className="flex shrink-0 items-center gap-4">
            <Link
              href={href('/community')}
              aria-current={current('/community')}
              className="hidden min-h-[2.5rem] items-center border-b-[3px] border-transparent font-semibold hover:underline aria-[current]:border-gold sm:flex"
            >
              {t('community')}
            </Link>
            {languages}
          </div>
        </div>
      </div>

      <div className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="container-page flex h-[4.75rem] items-center gap-6">
          <Link href={`/${locale}`} className="mr-auto flex min-w-0 items-center gap-3">
            <ChurchLogo height={56} />
            <span className="min-w-0 leading-tight">
              <span className="block font-heading text-[1.1875rem] font-bold tracking-tight">{name}</span>
              <span className="hidden text-[0.875rem] text-ink-soft min-[420px]:block">{fullName}</span>
            </span>
          </Link>

          <nav aria-label={t('label')} className="hidden nav:block">
            <ul className="flex">
              {pages.map(({ key, path }) => (
                <li key={key}>
                  <Link
                    href={href(path)}
                    aria-current={current(path)}
                    className="flex h-[4.75rem] items-center border-b-[3px] border-t-[3px] border-transparent px-2.5 text-base font-semibold hover:text-brand aria-[current]:border-b-gold aria-[current]:text-brand"
                  >
                    {t(key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <Link href={href('/donate')} className="btn btn-primary btn-sm hidden shrink-0 sm:inline-flex">
            {t('donate')}
          </Link>

          <button
            ref={toggle}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? t('menu_close') : t('menu_open')}
            className="-mr-2 flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-brand nav:hidden"
          >
            <Icon name={open ? 'close' : 'menu'} className="h-7 w-7" />
          </button>
        </div>

        <nav
          id="menu-mobile"
          aria-label={t('label')}
          hidden={!open}
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.75rem)] overflow-y-auto border-b-2 border-gold bg-white nav:hidden"
        >
          <ul className="container-page py-2">
            {[{ key: 'home', path: '' } as const, ...pages, ...morePages].map(({ key, path }) => (
              <li key={key} className="border-b border-line">
                <Link
                  href={href(path)}
                  aria-current={path ? current(path) : pathname === `/${locale}` ? 'page' : undefined}
                  className="flex min-h-[3.25rem] items-center text-lg font-semibold aria-[current]:border-l-4 aria-[current]:border-gold aria-[current]:pl-3 aria-[current]:text-brand"
                >
                  {t(key)}
                </Link>
              </li>
            ))}
            <li className="py-4">
              <Link href={href('/donate')} className="btn btn-primary w-full">
                {t('donate')}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
