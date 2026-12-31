'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { subscribeNewsletter, type SubscribeError } from '@/app/actions/public';

export default function NewsletterForm() {
  const t = useTranslations('Newsletter');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | SubscribeError>('idle');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setState('sending');
    try {
      const result = await subscribeNewsletter(new FormData(form));
      setState(result.ok ? 'done' : result.error);
      if (result.ok) form.reset();
    } catch {
      setState('server');
    }
  };

  const failed = state !== 'idle' && state !== 'sending' && state !== 'done';

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2 className="font-sans text-base font-bold tracking-normal text-gold">{t('title')}</h2>
      <p id="newsletter-aide" className="mt-3 text-white/80">
        {t('description')}
      </p>
      <label htmlFor="newsletter-email" className="mb-1.5 mt-4 block font-semibold">
        {t('label')}
      </label>
      <input
        id="newsletter-email"
        name="email"
        type="email"
        autoComplete="email"
        required
        aria-describedby="newsletter-aide newsletter-etat"
        aria-invalid={state === 'invalid' || undefined}
        className="field"
      />
      <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button type="submit" disabled={state === 'sending'} className="btn btn-light mt-3 w-full">
        {state === 'sending' ? t('sending') : t('submit')}
      </button>
      <p id="newsletter-etat" role="status" className={`mt-3 min-h-[1.5em] font-semibold ${failed ? 'border-l-4 border-gold pl-3' : ''}`}>
        {state === 'done' && t('success')}
        {failed && t(`error_${state}`)}
      </p>
    </form>
  );
}
