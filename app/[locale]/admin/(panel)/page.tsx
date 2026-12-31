import Link from 'next/link';
import { getDashboard } from '@/lib/admin-content';
import { getSiteStatus } from '@/lib/site-status';

export const metadata = { title: 'Tableau de bord' };

export default async function DashboardPage() {
  const counts = await getDashboard();
  const status = getSiteStatus();

  const sections = [
    { name: 'Annonces', href: 'announcements', count: counts.announcements, note: ['publiée', 'publiées'] },
    { name: 'Événements', href: 'events', count: counts.upcomingEvents, note: ['à venir', 'à venir'] },
    { name: 'Prédications', href: 'messages', count: counts.sermons, note: ['publiée', 'publiées'] },
    { name: 'Départements', href: 'departments', count: counts.departments, note: ['affiché', 'affichés'] },
    { name: 'Témoignages', href: 'testimonials', count: counts.testimonials, note: ['publié', 'publiés'] },
    { name: 'Verset par email', href: 'newsletter', count: counts.subscribers, note: ['adresse inscrite', 'adresses inscrites'] },
  ];

  return (
    <>
      <h1 className="text-3xl">Tableau de bord</h1>

      {counts.pending > 0 && (
        <p className="mt-6 border-l-[6px] border-gold bg-brand p-5 text-lg text-white">
          {counts.pending === 1 ? 'Un témoignage attend' : `${counts.pending} témoignages attendent`} votre relecture.{' '}
          <Link href="/fr/admin/testimonials" className="font-semibold underline underline-offset-4">
            Relire
          </Link>
        </p>
      )}

      <ul className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {sections.map(({ name, href, count, note }) => (
          <li key={href} className="bg-white">
            <Link href={`/fr/admin/${href}`} className="block p-5 hover:bg-brand-soft">
              <span className="block font-semibold text-brand">{name}</span>
              <span className="font-heading text-3xl font-bold">{count}</span>{' '}
              <span className="text-ink-soft">{note[count > 1 ? 1 : 0]}</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-2xl">Réglages du site</h2>
      <ul className="mt-4 border-t border-line">
        {status.map(({ name, ok, detail }) => (
          <li key={name} className="grid gap-x-6 gap-y-1 border-b border-line py-4 md:grid-cols-[10rem_7rem_1fr]">
            <h3 className="text-lg">{name}</h3>
            <p className={ok ? 'font-semibold text-brand' : 'font-semibold text-danger'}>{ok ? 'En place' : 'À régler'}</p>
            <p className="break-words">{detail}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-ink-soft">
        Ces réglages se font dans les variables d’environnement de l’hébergeur, puis en redéployant le site.
      </p>
    </>
  );
}
