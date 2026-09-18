'use client';

import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import CommunityGroupPreview from '@/components/CommunityGroupPreview';
import BrandMark from '@/components/BrandMark';
import { getWhatsAppDirectHref } from '@/lib/site-links';
import { siteImages } from '@/lib/site-images';

const groupKeys = ['g1', 'g2', 'g3', 'g4'] as const;
const groupImages = [
  siteImages.wa04,
  siteImages.wa05,
  siteImages.wa06,
  siteImages.wa07,
];

export default function Community() {
  const t = useTranslations('Community');
  const locale = (useParams()?.locale as string) || 'fr';

  const joinGroupWa = (groupTitle: string) =>
    getWhatsAppDirectHref(
      locale === 'fr'
        ? `Bonjour, je souhaite en savoir plus sur le groupe « ${groupTitle} » à l’ÉPUC Nkoabang.`
        : `Hello, I’d like to learn more about the “${groupTitle}” group at EPUC Nkoabang.`
    );

  return (
    <div className="w-full min-w-0" style={{ background: 'var(--church-cream)' }}>

      <section className="hero-band">
        <img src={siteImages.wa02} alt="" className="img-section"
          onError={(e) => { (e.target as HTMLImageElement).src = siteImages.waHero; }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(7,10,20,.88) 0%, rgba(7,10,20,.40) 70%, transparent 100%)' }} />
        <div className="hero-band-inner">
          <span className="badge-gold mb-3 inline-flex items-center gap-2">
            <BrandMark brand="whatsapp" size={16} />
            {t('badge')}
          </span>
          <h1 className="font-display text-page-title font-semibold text-white">{t('title')}</h1>
          <p className="text-white/65 mt-2 max-w-lg text-sm sm:text-base">{t('subtitle')}</p>
        </div>
      </section>

      <CommunityGroupPreview />

      <section className="relative py-16 sm:py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img src={siteImages.wa08} alt="" className="img-section"
            onError={(e) => { (e.target as HTMLImageElement).src = siteImages.wa03; }} />
          <div className="absolute inset-0" style={{ background: 'rgba(7,10,20,.88)' }} />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-2">{t('groups_section_title')}</h2>
            <p className="text-white/60 text-sm max-w-xl mx-auto">{t('groups_section_desc')}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {groupKeys.map((k, i) => (
              <div key={k} className="card-glass border border-white/10 p-6 animate-fade-in"
                style={{ animationDelay: `${i * .12}s` }}>
                <div className="w-12 h-12 rounded-xl overflow-hidden mb-5 border border-white/10">
                  <img src={groupImages[i]} alt="" className="w-full h-full object-cover" />
                </div>
                <h3 className="font-bold text-white text-lg mb-2">{t(`${k}_title` as any)}</h3>
                <p className="text-white/65 text-sm leading-relaxed mb-5">{t(`${k}_desc` as any)}</p>
                <a
                  href={joinGroupWa(t(`${k}_title` as any))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#25D366] hover:underline transition-colors"
                >
                  <BrandMark brand="whatsapp" size={14} />
                  {t('join_btn')}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24 dark-bg" style={{ background: 'var(--church-navy)' }}>
        <div className="max-w-3xl mx-auto px-4 text-center">
          <div className="divider-gold" />
          <blockquote className="font-display italic text-2xl sm:text-3xl text-white/90 leading-relaxed my-8">
            {t('verse')}
          </blockquote>
          <cite className="not-italic text-[var(--church-gold)] font-semibold text-sm">{t('verse_ref')}</cite>
          <div className="divider-gold mt-8" />
        </div>
      </section>

      <section className="hero-band max-h-72 sm:max-h-80">
        <img src={siteImages.wa09} alt="Communauté ÉPUC" className="img-section"
          onError={(e) => { (e.target as HTMLImageElement).src = siteImages.wa01; }} />
        <div className="absolute inset-0 bg-[var(--church-navy)]/25" />
      </section>
    </div>
  );
}
