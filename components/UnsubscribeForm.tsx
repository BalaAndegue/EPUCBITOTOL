'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { unsubscribe } from '@/app/actions/public';

type Props = { id: string; signature: string; valid: boolean };

/** Un clic de confirmation est demandé : certaines messageries ouvrent les liens toutes seules. */
export default function UnsubscribeForm({ id, signature, valid }: Props) {
  const t = useTranslations('Unsubscribe');
  const locale = useLocale();
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'invalid' | 'server'>(valid ? 'idle' : 'invalid');

  const confirm = async () => {
    setState('sending');
    try {
      const result = await unsubscribe(id, signature);
      setState(result.ok ? 'done' : result.error);
    } catch {
      setState('server');
    }
  };

  const text = { idle: 'text', sending: 'text', done: 'done', invalid: 'invalid', server: 'error' } as const;

  return (
    <>
      <p role="status" className="mt-4 max-w-xl text-lg">
        {t(text[state])}
      </p>
      {state === 'invalid' ? (
        <Link href={`/${locale}/contact`} className="btn btn-primary mt-8">
          {t('contact')}
        </Link>
      ) : (
        state !== 'done' && (
          <button type="button" onClick={confirm} disabled={state === 'sending'} className="btn btn-primary mt-8">
            {t('confirm')}
          </button>
        )
      )}
    </>
  );
}
