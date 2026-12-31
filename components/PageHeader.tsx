import Photo from '@/components/Photo';
import type { PhotoName } from '@/lib/site-images';

type Props = { title: string; lead: string; photo?: PhotoName; focus?: string };

/** En-tête des pages intérieures : une fenêtre du temple posée sur le bord du bandeau. */
export default function PageHeader({ title, lead, photo, focus }: Props) {
  return (
    <header className="border-b-2 border-gold bg-paper">
      <div className="container-page flex items-end justify-between gap-6 sm:gap-10">
        <div className="max-w-2xl py-10 sm:py-14">
          <h1>{title}</h1>
          <p className="mt-3 text-lg text-ink-soft sm:text-xl">{lead}</p>
        </div>
        {photo && (
          <div className="arch hidden aspect-[4/5] w-44 shrink-0 self-end sm:mt-8 sm:block md:w-56">
            <Photo name={photo} sizes="224px" focus={focus} eager />
          </div>
        )}
      </div>
    </header>
  );
}
