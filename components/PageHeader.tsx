import Photo from '@/components/Photo';
import type { PhotoName } from '@/lib/site-images';

type Props = { title: string; lead: string; photo?: PhotoName; focus?: string; children?: React.ReactNode };

/** En-tête des pages intérieures : une fenêtre du temple posée sur le bord du bandeau. */
export default function PageHeader({ title, lead, photo, focus, children }: Props) {
  return (
    <header className="on-dark border-b-[6px] border-gold bg-brand-deep text-white">
      <div className="container-page flex items-end justify-between gap-6 sm:gap-10">
        <div className="max-w-2xl py-10 sm:py-14">
          <h1>{title}</h1>
          <p className="mt-3 text-lg text-white/85 sm:text-xl">{lead}</p>
          {children}
        </div>
        {photo && (
          <div className="arch hidden aspect-[4/5] w-44 shrink-0 self-end sm:mt-10 sm:block md:w-60">
            <Photo name={photo} sizes="240px" focus={focus} eager />
          </div>
        )}
      </div>
    </header>
  );
}
