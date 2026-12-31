import { notFound } from 'next/navigation';

/** Toute adresse inconnue affiche la page 404 du site, dans la langue du visiteur. */
export default function UnknownPage() {
  notFound();
}
