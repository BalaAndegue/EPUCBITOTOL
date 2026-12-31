'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '@/components/Icon';
import { logout } from '@/app/actions/auth';
import { usePageState } from '@/lib/use-page-state';

type Entry = { name: string; path: string; count?: number };

export default function AdminNav({ pending }: { pending: { inbox: number; testimonials: number } }) {
  const pathname = usePathname();
  const [open, setOpen] = usePageState();

  const groups: { title: string; entries: Entry[] }[] = [
    { title: '', entries: [{ name: 'Tableau de bord', path: '' }] },
    {
      title: 'Publier',
      entries: [
        { name: 'Activités en images', path: '/activities' },
        { name: 'Annonces', path: '/announcements' },
        { name: 'Événements', path: '/events' },
        { name: 'École du dimanche', path: '/lessons' },
        { name: 'Prédications', path: '/messages' },
        { name: 'Départements', path: '/departments' },
      ],
    },
    {
      title: 'Répondre',
      entries: [
        { name: 'Messages reçus', path: '/inbox', count: pending.inbox },
        { name: 'Témoignages', path: '/testimonials', count: pending.testimonials },
        { name: 'Verset par email', path: '/newsletter' },
      ],
    },
    {
      title: 'Gérer',
      entries: [
        { name: 'Photos et fichiers', path: '/files' },
        { name: 'Réglages', path: '/settings' },
      ],
    },
  ];

  const leave = async () => {
    await logout();
    // Rechargement complet : rien de l'administration ne reste en mémoire dans le navigateur.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign('/fr/admin/login');
  };

  const isCurrent = (href: string) => pathname === href || (href !== '/fr/admin' && pathname.startsWith(`${href}/`));
  const item = 'flex min-h-[2.75rem] w-full lg:min-h-[2.375rem] items-center justify-between gap-3 border-l-4 border-transparent px-5 text-left hover:bg-white/10';
  const total = pending.inbox + pending.testimonials;

  return (
    <header className="on-dark sticky top-0 z-30 bg-ink text-white lg:h-[100dvh] lg:w-64 lg:shrink-0 lg:overflow-y-auto">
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
          className="flex min-h-[2.75rem] items-center gap-2 px-2 font-semibold lg:hidden"
        >
          Menu
          {!open && total > 0 && <span className="rounded bg-gold px-1.5 text-sm font-bold text-ink">{total}</span>}
          <Icon name={open ? 'close' : 'menu'} className="h-6 w-6" />
        </button>
      </div>
      <nav
        id="menu-admin"
        aria-label="Administration"
        className={`${open ? 'block' : 'hidden'} max-h-[calc(100dvh-4.5rem)] overflow-y-auto pb-6 lg:block lg:max-h-none`}
      >
        {groups.map(({ title, entries }) => (
          <div key={title || 'accueil'} className={title ? 'mt-4' : undefined}>
            {title && <p className="px-6 pb-1 text-[0.9375rem] font-bold text-gold">{title}</p>}
            <ul>
              {entries.map(({ name, path, count = 0 }) => {
                const href = `/fr/admin${path}`;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={isCurrent(href) ? 'page' : undefined}
                      className={`${item} aria-[current]:border-gold aria-[current]:bg-white/10 aria-[current]:font-semibold`}
                    >
                      {name}
                      {count > 0 && (
                        <span className="rounded bg-gold px-1.5 text-sm font-bold text-ink">
                          {count}
                          <span className="sr-only"> à traiter</span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <ul className="mt-5 border-t border-white/20 pt-4">
          <li>
            <a href="/fr" target="_blank" className={item}>
              Voir le site
            </a>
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
