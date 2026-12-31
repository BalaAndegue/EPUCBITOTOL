'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

/** Au-delà, la navigation a été abandonnée : la barre ne doit pas rester affichée. */
const GIVE_UP = 30_000;

/**
 * Fine barre en haut de l'écran entre le toucher d'un lien et l'arrivée de la page. Sans elle, rien ne bouge sur une
 * connexion lente et le visiteur croit que le lien ne marche pas.
 */
export default function PageProgress() {
  const pathname = usePathname();
  const [waiting, setWaiting] = useState(false);

  useEffect(() => setWaiting(false), [pathname]);

  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setWaiting(false), GIVE_UP);
    return () => clearTimeout(timer);
  }, [waiting]);

  useEffect(() => {
    // Next.js annule le chargement habituel des liens qu'il ouvre lui-même ; pour les autres, le navigateur montre l'attente.
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (!link || !event.defaultPrevented || link.origin !== window.location.origin) return;
      if (/^\/(fr|en)(\/|$)/.test(link.pathname) && link.pathname !== window.location.pathname) setWaiting(true);
    };
    window.addEventListener('click', onClick);
    return () => window.removeEventListener('click', onClick);
  }, []);

  return waiting ? <div aria-hidden="true" className="page-progress" /> : null;
}
