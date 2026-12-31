'use client';

import { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { CONSENT_CHANGED, readConsent } from '@/lib/consent';

export default function AnalyticsConsent() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(readConsent() === true);
    const onChange = (event: Event) => setEnabled((event as CustomEvent<boolean>).detail);
    window.addEventListener(CONSENT_CHANGED, onChange);
    return () => window.removeEventListener(CONSENT_CHANGED, onChange);
  }, []);

  return enabled ? <Analytics /> : null;
}
