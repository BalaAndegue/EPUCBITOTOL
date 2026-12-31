'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import BrandMark from '@/components/BrandMark';
import { getWhatsAppDirectHref } from '@/lib/site-links';

type Failure = 'invalid' | 'rate_limited' | 'server';

export default function ContactForm() {
  const t = useTranslations('Contact');
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' });
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | Failure>('idle');
  const outcome = useRef<HTMLDivElement>(null);

  const failed = state === 'invalid' || state === 'rate_limited' || state === 'server';

  useEffect(() => {
    if (state === 'sent' || failed) outcome.current?.focus();
  }, [state, failed]);

  const update = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((values) => ({ ...values, [event.target.name]: event.target.value }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setState('sending');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (response.ok) {
        setState('sent');
        setForm({ name: '', email: '', message: '', website: '' });
      } else {
        setState(response.status === 400 ? 'invalid' : response.status === 429 ? 'rate_limited' : 'server');
      }
    } catch {
      setState('server');
    }
  };

  if (state === 'sent') {
    return (
      <div ref={outcome} tabIndex={-1} role="status" className="border-l-4 border-gold bg-paper p-6">
        <h3>{t('sent_title')}</h3>
        <p className="mt-2">{t('sent_desc')}</p>
        <button type="button" onClick={() => setState('idle')} className="link mt-4">
          {t('sent_again')}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {failed && (
        <div ref={outcome} tabIndex={-1} role="alert" className="border-l-4 border-danger bg-paper p-5">
          <p className="font-bold text-danger">{t('error_title')}</p>
          <p className="mt-1">{t(`error_${state}`)}</p>
          {state !== 'invalid' && (
            <a
              href={getWhatsAppDirectHref(t('whatsapp_text', { name: form.name, message: form.message }))}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm mt-4"
            >
              <BrandMark brand="whatsapp" size={20} />
              {t('error_whatsapp')}
            </a>
          )}
        </div>
      )}

      <div>
        <label htmlFor="contact-nom" className="label">
          {t('form_name')}
        </label>
        <input
          id="contact-nom"
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={120}
          value={form.name}
          onChange={update}
          className="field"
        />
      </div>
      <div>
        <label htmlFor="contact-email" className="label">
          {t('form_email')}
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          value={form.email}
          onChange={update}
          aria-describedby="contact-email-aide"
          className="field"
        />
        <p id="contact-email-aide" className="field-hint">
          {t('form_email_hint')}
        </p>
      </div>
      <div>
        <label htmlFor="contact-message" className="label">
          {t('form_message')}
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={6}
          maxLength={5000}
          value={form.message}
          onChange={update}
          className="field"
        />
      </div>
      <input
        name="website"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={form.website}
        onChange={update}
        className="hidden"
      />
      <button type="submit" disabled={state === 'sending'} className="btn btn-primary">
        {state === 'sending' ? t('form_sending') : t('form_submit')}
      </button>
    </form>
  );
}
