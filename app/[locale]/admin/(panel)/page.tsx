import Link from 'next/link';
import SiteStatus from '@/components/admin/SiteStatus';
import { getDashboard } from '@/lib/admin-content';

export const metadata = { title: 'Tableau de bord' };

const plural = (count: number, one: string, many: string) => `${count} ${count > 1 ? many : one}`;

const tasks = [
  { href: 'activities/new', name: 'Des photos ou une vidéo', detail: 'Un baptême, un culte, une sortie.' },
  { href: 'announcements/new', name: 'Une annonce', detail: 'Une nouvelle, un rappel, une affiche.' },
  { href: 'events/new', name: 'Un événement', detail: 'Un rendez-vous à venir, avec sa date.' },
  { href: 'lessons/new', name: 'Une leçon', detail: 'École du dimanche : Word, PDF ou texte.' },
  { href: 'messages/new', name: 'Une prédication', detail: 'Un son, une vidéo, un lien YouTube.' },
];

export default async function DashboardPage() {
  const counts = await getDashboard();

  const todo = [
    { href: 'inbox', count: counts.unread, text: plural(counts.unread, 'message à lire', 'messages à lire') },
    { href: 'testimonials', count: counts.pending, text: plural(counts.pending, 'témoignage à relire', 'témoignages à relire') },
  ].filter(({ count }) => count > 0);

  const online = [
    { href: 'activities', text: plural(counts.albums, 'activité en images', 'activités en images') },
    { href: 'announcements', text: plural(counts.announcements, 'annonce', 'annonces') },
    { href: 'events', text: plural(counts.events, 'événement à venir', 'événements à venir') },
    { href: 'lessons', text: plural(counts.lessons, 'leçon', 'leçons') },
    { href: 'messages', text: plural(counts.sermons, 'prédication', 'prédications') },
    { href: 'departments', text: plural(counts.departments, 'département', 'départements') },
    { href: 'testimonials', text: plural(counts.testimonials, 'témoignage', 'témoignages') },
    { href: 'newsletter', text: plural(counts.subscribers, 'inscrit au verset', 'inscrits au verset') },
    { href: 'files', text: plural(counts.stored, 'fichier envoyé', 'fichiers envoyés') },
  ];

  return (
    <>
      {todo.length > 0 && (
        <ul className="mb-9 flex flex-wrap gap-3">
          {todo.map(({ href, text }) => (
            <li key={href}>
              <Link href={`/fr/admin/${href}`} className="flex min-h-[3rem] items-center border-l-[6px] border-gold bg-brand-soft px-5 text-lg font-semibold hover:underline">
                {text}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <h1 className="text-3xl">
        Que <span className="whitespace-nowrap">voulez-vous</span> publier ?
      </h1>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        {tasks.map(({ href, name, detail }, index) => (
          <li key={href} className={index < 2 ? 'lg:col-span-3' : 'lg:col-span-2'}>
            <Link
              href={`/fr/admin/${href}`}
              className={`flex h-full min-h-[6rem] flex-col rounded-lg border-2 p-5 transition-colors ${
                index === 0
                  ? 'on-dark border-brand bg-brand text-white hover:bg-brand-deep'
                  : 'border-line bg-white hover:border-brand hover:bg-brand-soft'
              }`}
            >
              <span className="font-heading text-xl font-bold leading-snug">{name}</span>
              <span className={index === 0 ? 'text-white/85' : 'text-ink-soft'}>{detail}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-12 grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_1.4fr]">
        <section>
          <h2 className="text-2xl">Sur le site en ce moment</h2>
          <ul className="mt-4 border-t border-line">
            {online.map(({ href, text }) => (
              <li key={href} className="border-b border-line">
                <Link href={`/fr/admin/${href}`} className="block py-2.5 hover:text-brand hover:underline">
                  {text}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-2xl">État du site</h2>
          <SiteStatus />
        </section>
      </div>
    </>
  );
}
