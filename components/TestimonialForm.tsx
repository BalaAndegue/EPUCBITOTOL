'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { submitTestimonial } from '@/app/actions/public';

export default function TestimonialForm() {
  const t = useTranslations('Home');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'invalid' | 'rate_limited' | 'server'>('idle');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setState('sending');
    try {
      const result = await submitTestimonial(new FormData(form));
      setState(result.ok ? 'done' : result.error);
      if (result.ok) form.reset();
    } catch {
      setState('server');
    }
  };

  const failed = state === 'invalid' || state === 'rate_limited' || state === 'server';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor="temoin" className="label">
          {t('form_name')}
        </label>
        <input id="temoin" name="name" type="text" autoComplete="name" required maxLength={80} className="field" />
      </div>
      <div>
        <label htmlFor="temoignage" className="label">
          {t('form_message')}
        </label>
        <textarea
          id="temoignage"
          name="message"
          required
          rows={5}
          maxLength={2000}
          aria-describedby="temoignage-aide"
          className="field"
        />
        <p id="temoignage-aide" className="field-hint">
          {t('form_desc')}
        </p>
      </div>
      <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button type="submit" disabled={state === 'sending'} className="btn btn-primary">
        {state === 'sending' ? t('form_sending') : t('form_submit')}
      </button>
      <p
        role="status"
        className={failed ? 'border-l-4 border-danger pl-3 font-semibold text-danger' : 'font-semibold text-brand'}
      >
        {state === 'done' && t('form_sent')}
        {failed && t(`error_${state}`)}
      </p>
    </form>
  );
}
