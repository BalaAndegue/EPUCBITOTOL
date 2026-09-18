import { prisma } from '@/lib/prisma';
import MessagesClient from '@/components/MessagesClient';
import { getTranslations } from 'next-intl/server';
import { siteImages } from '@/lib/site-images';

const IMG = {
  hero: siteImages.wa06,
};

export default async function Messages({ params }: { params: { locale: string } }) {
  const locale = params.locale || 'fr';
  const t = await getTranslations({ locale, namespace: 'Messages' });

  let sermons: any[] = [];
  try {
    sermons = await prisma.sermon.findMany({ orderBy: { date: 'desc' } });
  } catch (err) {
    console.error('DB error (sermons):', err);
  }

  return (
    <div className="w-full min-w-0" style={{ background: 'var(--church-cream)' }}>

      {/* HERO */}
      <section className="hero-band">
        <img src={IMG.hero} alt={t('hero_alt')} className="img-section" />
        <div className="absolute inset-0"
          style={{ background: 'linear-gradient(to top, rgba(7,10,20,.90) 0%, rgba(7,10,20,.45) 70%, transparent 100%)' }} />
        <div className="hero-band-inner">
          <span className="badge-gold mb-3 inline-flex">{t('badge')}</span>
          <h1 className="font-display text-page-title font-semibold text-white">
            {t('title')}
          </h1>
          <p className="text-white/70 mt-2 max-w-lg text-sm sm:text-base">
            {t('subtitle')}
          </p>
        </div>
      </section>

      <MessagesClient initialSermons={sermons} locale={locale} />
    </div>
  );
}
