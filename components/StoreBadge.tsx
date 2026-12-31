/* eslint-disable @next/next/no-img-element */
import { useLocale } from 'next-intl';

const stores = {
  android: { file: 'google-play', type: 'webp', width: 148, fr: 'Disponible sur Google Play', en: 'Get it on Google Play' },
  iphone: { file: 'app-store', type: 'svg', width: 139, fr: 'Télécharger dans l’App Store', en: 'Download on the App Store' },
} as const;

/** Bouton officiel d'un magasin d'applications, dans la langue de la page. */
export default function StoreBadge({ store, app, href }: { store: keyof typeof stores; app: string; href: string }) {
  const locale = useLocale() === 'en' ? 'en' : 'fr';
  const { file, type, width, [locale]: label } = stores[store];

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-block rounded-md">
      <img src={`/icons/brands/${file}-${locale}.${type}`} alt={`${app} : ${label}`} width={width} height={44} className="h-11 w-auto" />
    </a>
  );
}
