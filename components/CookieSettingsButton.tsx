'use client';

import { CONSENT_OPEN } from '@/lib/consent';

export default function CookieSettingsButton({ label, className }: { label: string; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN))}>
      {label}
    </button>
  );
}
