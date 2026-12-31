'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '@/components/Icon';
import { logout } from '@/app/actions/auth';

const sections = [
  { name: 'Tableau de bord', href: '/fr/admin' },
  { name: 'Annonces', href: '/fr/admin/announcements' },
  { name: 'Événements', href: '/fr/admin/events' },
  { name: 'Prédications', href: '/fr/admin/messages' },
  { name: 'Départements', href: '/fr/admin/departments' },
  { name: 'Témoignages', href: '/fr/admin/testimonials' },
  { name: 'Verset par email', href: '/fr/admin/newsletter' },
];

export default function AdminNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const leave = async () => {
    await logout();
    window.location.assign('/fr/admin/login');
  };

  const item = 'flex min-h-[2.75rem] w-full items-center border-l-4 border-transparent px-5 text-left hover:bg-white/10';

  return (
    <header className="on-dark sticky top-0 z-30 bg-ink text-white lg:h-[100dvh] lg:w-60 lg:shrink-0 lg:overflow-y-auto">
      <div className="flex items-center justify-between py-3 pl-5 pr-3 lg:py-6">
        <p className="font-heading text-lg font-bold leading-tight">
          ÉPUC Nkoabang
          <span className="block font-sans text-base font-normal text-white/80">Administration</span>
        </p>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="menu-admin"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          className="flex h-11 w-11 items-center justify-center lg:hidden"
        >
          <Icon name={open ? 'close' : 'menu'} className="h-6 w-6" />
        </button>
      </div>
      <nav id="menu-admin" aria-label="Administration" className={`${open ? 'block' : 'hidden'} pb-4 lg:block`}>
        <ul>
          {sections.map(({ name, href }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={pathname === href ? 'page' : undefined}
                className={`${item} aria-[current]:border-gold aria-[current]:bg-white/10 aria-[current]:font-semibold`}
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mt-4 border-t border-white/20 pt-4">
          <li>
            <Link href="/fr" className={item}>
              Voir le site
            </Link>
          </li>
          <li>
            <button type="button" onClick={leave} className={item}>
              Se déconnecter
            </button>
          </li>
        </ul>
      </nav>
    </header>
  );
}
