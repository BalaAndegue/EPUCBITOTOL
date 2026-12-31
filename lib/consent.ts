import { useSyncExternalStore } from 'react';

/** Choix du visiteur pour la mesure d'audience, gardé dans son navigateur. */
const STORAGE_KEY = 'epuc_cookie_consent_v2';
const CONSENT_CHANGED = 'epuc-consent-updated';

export const CONSENT_OPEN = 'epuc-consent-open';

/** Stockage bloqué : le choix vaut pour cette visite seulement. */
let choice: boolean | null = null;

/** true ou false selon le choix, null s'il n'a pas encore été fait. */
function readConsent(): boolean | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? Boolean(JSON.parse(saved).analytics) : choice;
  } catch {
    return choice;
  }
}

function subscribe(notify: () => void) {
  window.addEventListener(CONSENT_CHANGED, notify);
  return () => window.removeEventListener(CONSENT_CHANGED, notify);
}

/** Comme readConsent ; undefined tant que la page vient du serveur, qui ne connaît pas ce choix. */
export function useConsent(): boolean | null | undefined {
  return useSyncExternalStore<boolean | null | undefined>(subscribe, readConsent, () => undefined);
}

export function saveConsent(analytics: boolean): void {
  choice = analytics;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ necessary: true, analytics }));
  } catch {
    // Rien à garder.
  }
  window.dispatchEvent(new Event(CONSENT_CHANGED));
}
