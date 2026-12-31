'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import BrandMark from '@/components/BrandMark';
import { formatAmount, MAX_DONATION, MAX_NOTE, MIN_DONATION, parseAmount } from '@/lib/donation';
import { getWhatsAppDirectHref } from '@/lib/site-links';

type Failure = 'invalid' | 'rate_limited' | 'server';

export default function DonationForm({ test }: { test: boolean }) {
  const t = useTranslations('Donate');
  const locale = useLocale();
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | Failure>('idle');
  const field = useRef<HTMLInputElement>(null);
  const failure = useRef<HTMLDivElement>(null);

  const amount = parseAmount(text);
  const limits = { min: formatAmount(MIN_DONATION, locale), max: formatAmount(MAX_DONATION, locale) };

  useEffect(() => {
    if (state === 'server' || state === 'rate_limited') failure.current?.focus();
  }, [state]);

  // Un retour en arrière depuis la page de paiement peut réafficher le formulaire bloqué sur « Ouverture ».
  useEffect(() => {
    const unlock = (event: PageTransitionEvent) => event.persisted && setState('idle');
    window.addEventListener('pageshow', unlock);
    return () => window.removeEventListener('pageshow', unlock);
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (amount === null) {
      setState('invalid');
      field.current?.focus();
      return;
    }
    setState('sending');
    try {
      const response = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, note, locale }),
      });
      if (response.ok) {
        window.location.assign((await response.json()).url);
      } else {
        setState(response.status === 400 ? 'invalid' : response.status === 429 ? 'rate_limited' : 'server');
      }
    } catch {
      setState('server');
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 max-w-lg space-y-5">
      {(state === 'server' || state === 'rate_limited') && (
        <div ref={failure} tabIndex={-1} role="alert" className="border-l-4 border-danger bg-paper p-5">
          <p className="font-bold text-danger">{t('error_title')}</p>
          <p className="mt-1">{t(`error_${state}`)}</p>
          <a
            href={getWhatsAppDirectHref(t('none_prefill'))}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-sm mt-4"
          >
            {t('none_whatsapp')}
          </a>
        </div>
      )}

      {test && <p className="border-l-4 border-gold bg-paper p-4 font-semibold">{t('test')}</p>}

      <ul className="flex flex-wrap gap-x-8 gap-y-3">
        {(['mtn', 'orange'] as const).map((brand) => (
          <li key={brand} className="flex items-center gap-3 font-semibold">
            <BrandMark brand={brand} size={36} />
            {t(brand)}
          </li>
        ))}
      </ul>

      <div>
        <label htmlFor="don-montant" className="label">
          {t('amount')}
        </label>
        <input
          ref={field}
          id="don-montant"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          required
          maxLength={16}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            if (state === 'invalid') setState('idle');
          }}
          aria-invalid={state === 'invalid'}
          aria-describedby="don-montant-aide"
          className="field font-heading text-2xl font-bold"
        />
        <p
          id="don-montant-aide"
          className={state === 'invalid' ? 'mt-1.5 font-semibold text-danger' : 'field-hint'}
        >
          {t(state === 'invalid' ? 'amount_error' : 'amount_hint', limits)}
        </p>
      </div>

      <div>
        <label htmlFor="don-motif" className="label">
          {t('note')}
        </label>
        <input
          id="don-motif"
          type="text"
          autoComplete="off"
          maxLength={MAX_NOTE}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          aria-describedby="don-motif-aide"
          className="field"
        />
        <p id="don-motif-aide" className="field-hint">
          {t('note_hint')}
        </p>
      </div>

      <div>
        <button type="submit" disabled={state === 'sending'} className="btn btn-primary">
          {state === 'sending'
            ? t('sending')
            : amount === null
              ? t('submit')
              : t('submit_amount', { amount: formatAmount(amount, locale) })}
        </button>
        <p className="mt-4">{t('next')}</p>
      </div>
    </form>
  );
}
