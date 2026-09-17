'use client';

import { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';

const STORAGE_KEY = 'epuc_cookie_consent_v2';

function analyticsAllowed(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { analytics?: boolean };
    return !!parsed.analytics;
  } catch {
    return false;
  }
}

export default function AnalyticsConsent() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(analyticsAllowed());

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setEnabled(analyticsAllowed());
    };
    window.addEventListener('storage', onStorage);

    const onConsent = () => setEnabled(analyticsAllowed());
    window.addEventListener('epuc-consent-updated', onConsent);

    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('epuc-consent-updated', onConsent);
    };
  }, []);

  if (!enabled) return null;
  return <Analytics />;
}
