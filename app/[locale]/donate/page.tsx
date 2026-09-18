'use client';

import { CheckCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import ChurchLogo from '@/components/ChurchLogo';
import BrandMark, { type BrandId } from '@/components/BrandMark';
import { siteImages } from '@/lib/site-images';

const paymentMethods: {
  id: string;
  label: string;
  brand: BrandId;
  color: string;
  textColor: string;
  bg: string;
  badgeKey: string | null;
  items: { label: string; value: string }[];
}[] = [
  {
    id: 'mtn',
    label: 'MTN Mobile Money',
    brand: 'mtn',
    color: '#FFCC00',
    textColor: '#1C1917',
    bg: 'bg-yellow-50',
    badgeKey: 'recommended',
    items: [
      { label: 'Numéro', value: '+237 6 70 00 00 00' },
      { label: 'Nom', value: 'ÉPUC Nkoabang' },
      { label: 'Code USSD', value: '*126*1*numéro*montant#' },
    ]
  },
  {
    id: 'orange',
    label: 'Orange Money',
    brand: 'orange',
    color: '#FF6600',
    textColor: '#FFF',
    bg: 'bg-orange-50',
    badgeKey: null,
    items: [
      { label: 'Numéro', value: '+237 6 93 00 00 00' },
      { label: 'Nom', value: 'ÉPUC Nkoabang' },
      { label: 'Code USSD', value: '#150*numéro*montant#' },
    ]
  },
  {
    id: 'bank',
    label: 'Virement Bancaire',
    brand: 'uba',
    color: '#1E3A8A',
    textColor: '#FFF',
    bg: 'bg-blue-50',
    badgeKey: null,
    items: [
      { label: 'Banque', value: 'UBA Cameroun' },
      { label: 'Compte', value: '00100333-06214 xxx' },
      { label: 'Swift', value: 'UNAFCMCX' },
    ]
  },
];

const impactPhotos = [
  { image: siteImages.wa01, tKey: 'impact_1' },
  { image: siteImages.wa03, tKey: 'impact_2' },
  { image: siteImages.wa05, tKey: 'impact_3' },
  { image: siteImages.wa10, tKey: 'impact_4' },
];

export default function Donate() {
  const t = useTranslations('Donate');

  return (
    <div className="w-full min-w-0" style={{ background: 'var(--church-cream)' }}>

      {/* HERO */}
      <section className="hero-band lg:h-80">
        <img src={siteImages.wa04} alt="" className="img-section"
          onError={(e) => { (e.target as HTMLImageElement).src = siteImages.waHero; }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(7,10,20,.95) 0%, rgba(7,10,20,.50) 60%, rgba(7,10,20,.15) 100%)' }} />
        <div className="hero-band-inner max-w-5xl text-center">
          <div className="mx-auto mb-4">
            <ChurchLogo size={56} className="rounded-2xl ring-2 ring-white/20" />
          </div>
          <h1 className="font-display text-page-title font-semibold text-white mb-3">{t('title')}</h1>
          <p className="text-white/70 max-w-xl mx-auto text-sm sm:text-base italic">
            &ldquo;{t('verse')}&rdquo;
            <span className="block mt-1 not-italic text-white/50 text-xs">{t('verse_ref')}</span>
          </p>
        </div>
      </section>

      {/* MÉTHODES DE PAIEMENT */}
      <section className="py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="badge-gold mb-3 inline-flex">{t('badge')}</span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold" style={{ color: 'var(--church-text)' }}>
              {t('methods_title')}
            </h2>
            <p className="text-sm mt-2" style={{ color: 'var(--church-text-soft)' }}>{t('methods_sub')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {paymentMethods.map((m) => (
                <div key={m.id} className="card-soft overflow-hidden">
                  <div className="px-5 py-4 flex items-center justify-between"
                    style={{ background: m.color }}>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-white/95 flex items-center justify-center p-1">
                        <BrandMark brand={m.brand} size={m.id === 'orange' ? 28 : 24} />
                      </div>
                      <span className="font-bold text-sm" style={{ color: m.textColor }}>{m.label}</span>
                    </div>
                    {m.badgeKey && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20" style={{ color: m.textColor }}>
                        {t(m.badgeKey as any)}
                      </span>
                    )}
                  </div>

                  <div className="p-5 space-y-3">
                    {m.items.map((item, idx) => (
                      <div key={idx} className="flex items-start justify-between gap-2">
                        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--church-text-soft)' }}>
                          {item.label}
                        </span>
                        <span className="text-sm font-mono font-bold text-right" style={{ color: 'var(--church-text)' }}>
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="px-5 pb-5">
                    <div className="flex items-center gap-2 p-3 rounded-xl" style={{ background: 'var(--church-cream-deep)' }}>
                      <CheckCircle className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--church-green-mid)' }} />
                      <p className="text-xs" style={{ color: 'var(--church-text-mid)' }}>
                        {t('confirm_text')}
                      </p>
                    </div>
                  </div>
                </div>
            ))}
          </div>
        </div>
      </section>

      {/* VERSET */}
      <section className="py-10" style={{ background: 'var(--church-cream-deep)' }}>
        <div className="max-w-2xl mx-auto px-4 text-center">
          <div className="divider-gold" />
          <blockquote className="font-display italic text-lg sm:text-xl my-6 leading-relaxed"
            style={{ color: 'var(--church-text-mid)' }}>
            &ldquo;{t('verse')}&rdquo;
          </blockquote>
          <cite className="not-italic text-sm font-semibold" style={{ color: 'var(--church-gold)' }}>{t('verse_ref')}</cite>
          <div className="divider-gold mt-6" />
        </div>
      </section>

      {/* IMPACT */}
      <section className="py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="badge-gold mb-3 inline-flex">{t('impact_badge')}</span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold" style={{ color: 'var(--church-text)' }}>
              {t('impact_title')}
            </h2>
            <p className="text-sm mt-2" style={{ color: 'var(--church-text-soft)' }}>{t('impact_sub')}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {impactPhotos.map(({ image, tKey }) => (
              <div key={tKey} className="card-soft p-5 text-center">
                <div className="w-full h-28 rounded-2xl overflow-hidden mx-auto mb-4">
                  <img src={image} alt="" className="w-full h-full object-cover" />
                </div>
                <h3 className="font-semibold text-sm mb-2" style={{ color: 'var(--church-text)' }}>
                  {t(`${tKey}_title` as any)}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--church-text-soft)' }}>
                  {t(`${tKey}_desc` as any)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
