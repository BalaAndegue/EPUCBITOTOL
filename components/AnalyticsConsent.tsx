'use client';

import { Analytics } from '@vercel/analytics/react';
import { useConsent } from '@/lib/consent';

export default function AnalyticsConsent() {
  return useConsent() ? <Analytics /> : null;
}
