'use client';

import { Music, BookOpen, Users, Clock, ArrowRight, Heart, Moon, UserCircle } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { galleryAt, siteImages } from '@/lib/site-images';

const deptFallbacks = [siteImages.wa02, siteImages.wa04, siteImages.wa06, siteImages.wa08];

const actIcons = [BookOpen, Heart, Music, Moon, Users];
const actColors = [
  'text-[var(--church-gold)]',
  'text-rose-400',
  'text-blue-400',
  'text-purple-400',
  'text-emerald-400',
];

const activities = [
  { dayShortKey: 'a1_day_short', titleKey: 'a1_title', timeKey: 'a1_time', descKey: 'a1_desc' },
  { dayShortKey: 'a2_day_short', titleKey: 'a2_title', timeKey: 'a2_time', descKey: 'a2_desc' },
  { dayShortKey: 'a3_day_short', titleKey: 'a3_title', timeKey: 'a3_time', descKey: 'a3_desc' },
  { dayShortKey: 'a4_day_short', titleKey: 'a4_title', timeKey: 'a4_time', descKey: 'a4_desc' },
  { dayShortKey: 'a5_day_short', titleKey: 'a5_title', timeKey: 'a5_time', descKey: 'a5_desc' },
] as const;

export type DepartmentRow = {
  id: string;
  name: string;
  description: string | null;
  leader?: string | null;
  coverImage?: string | null;
};

type Props = {
  locale: string;
  departments: DepartmentRow[];
  emptyDepartmentsLabel: string;
};

export default function ActivitiesClient({ locale, departments, emptyDepartmentsLabel }: Props) {
  const t = useTranslations('Activities');

  return (
    <div className="w-full min-w-0" style={{ background: 'var(--church-cream)' }}>

      <section className="hero-band">
        <img src={siteImages.wa10} alt="" className="img-section"
          onError={(e) => { (e.target as HTMLImageElement).src = siteImages.waHero; }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(7,10,20,.88) 0%, rgba(7,10,20,.45) 60%, rgba(7,10,20,.20) 100%)' }} />
        <div className="hero-band-inner">
          <span className="badge-gold mb-3 inline-flex">{t('badge')}</span>
          <h1 className="font-display text-page-title font-semibold text-white">{t('title')}</h1>
          <p className="text-white/65 mt-2 max-w-lg text-sm sm:text-base">{t('subtitle')}</p>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-4">
          {activities.map((a, i) => {
            const Icon = actIcons[i];
            return (
              <div key={a.dayShortKey} className="card-soft overflow-hidden flex flex-col md:flex-row animate-fade-in"
                style={{ animationDelay: `${i * .1}s` }}>
                <div className="md:w-24 flex-shrink-0 flex flex-row md:flex-col items-center justify-center px-5 py-4 md:py-6 gap-3 md:gap-2"
                  style={{ background: 'var(--church-navy)' }}>
                  <Icon className={`w-6 h-6 ${actColors[i]}`} />
                  <span className={`font-bold text-xs uppercase tracking-wide text-center ${actColors[i]}`}>
                    {t(a.dayShortKey)}
                  </span>
                </div>
                <div className="flex-1 px-6 py-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                    <h3 className="font-bold text-[var(--church-text)] text-lg">{t(a.titleKey)}</h3>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--church-text-soft)] bg-[var(--church-border-soft)] px-3 py-1.5 rounded-full w-fit">
                      <Clock className="w-3.5 h-3.5" />
                      {t(a.timeKey)}
                    </span>
                  </div>
                  <p className="text-[var(--church-text-mid)] text-sm leading-relaxed">{t(a.descKey)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="py-16 sm:py-20 dark-bg" style={{ background: 'var(--church-navy)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-8 sm:mb-10 text-center">
            {t('groups_title')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {departments.length === 0 ? (
              <div className="col-span-2 text-center text-white/50 py-10">
                <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>{emptyDepartmentsLabel}</p>
              </div>
            ) : departments.map((d, idx) => (
              <div key={d.id} className="relative overflow-hidden rounded-2xl aspect-video group">
                <img src={d.coverImage || deptFallbacks[idx % deptFallbacks.length]} alt={d.name} className="img-section transition-transform duration-700 group-hover:scale-105"
                  onError={(e) => { (e.target as HTMLImageElement).src = galleryAt(idx + 2); }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute bottom-0 left-0 p-6 text-white w-full">
                  {d.leader && (
                    <div className="flex items-center gap-2 text-[var(--church-gold)] text-xs font-semibold mb-2">
                      <UserCircle className="w-4 h-4" />
                      Responsable : {d.leader}
                    </div>
                  )}
                  <h3 className="font-bold text-lg mb-1">{d.name}</h3>
                  <p className="text-white/70 text-sm leading-relaxed max-w-sm line-clamp-2">{d.description ?? ''}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative py-16 overflow-hidden dark-bg">
        <div className="absolute inset-0">
          <img src={siteImages.wa01} alt="" className="img-section"
            onError={(e) => { (e.target as HTMLImageElement).src = siteImages.wa09; }} />
          <div className="absolute inset-0" style={{ background: 'rgba(7,10,20,.87)' }} />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto px-4 text-center">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-4">{t('cta_title')}</h2>
          <p className="text-white/70 mb-8 text-sm sm:text-base">{t('cta_desc')}</p>
          <Link href={`/${locale}/contact`} className="btn-gold">
            {t('cta_btn')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
