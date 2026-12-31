import Link from 'next/link';
import { getSiteStatus } from '@/lib/site-status';

export default async function SiteStatus() {
  const status = await getSiteStatus();

  return (
    <ul className="mt-4 border-t border-line">
      {status.map(({ name, ok, detail, href }) => (
        <li key={name} className="border-b border-line py-4">
          <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg">
            {name}
            <span className={`tag font-sans ${ok ? 'tag-soft' : 'tag-urgent'}`}>{ok ? 'En place' : 'À régler'}</span>
          </h3>
          <p className="mt-1 break-words">
            {detail}{' '}
            {href && (
              <Link href={href} className="link">
                Régler les emails
              </Link>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}
