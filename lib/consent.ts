/** Choix du visiteur pour la mesure d'audience, gardé dans son navigateur. */
const STORAGE_KEY = 'epuc_cookie_consent_v2';

export const CONSENT_CHANGED = 'epuc-consent-updated';
export const CONSENT_OPEN = 'epuc-consent-open';

/** true ou false selon le choix, null s'il n'a pas encore été fait. */
export function readConsent(): boolean | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? Boolean(JSON.parse(saved).analytics) : null;
  } catch {
    return null;
  }
}

export function saveConsent(analytics: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ necessary: true, analytics }));
  } catch {
    // Stockage bloqué : le choix vaut pour cette visite seulement.
  }
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGED, { detail: analytics }));
}
