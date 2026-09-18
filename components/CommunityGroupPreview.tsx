'use client';

import { useTranslations, useLocale } from 'next-intl';
import BrandMark from '@/components/BrandMark';
import { getWhatsAppGroupHref } from '@/lib/site-links';

type PreviewMessage = {
  id: string;
  side: 'in' | 'out';
  authorKey: string;
  timeKey: string;
  bodyKey: string;
  /** Verset ou lien affiché au-dessus du corps */
  highlightKey?: string;
  bilingualEnKey?: string;
};

const MESSAGES: PreviewMessage[] = [
  { id: '1', side: 'in', authorKey: 'wa_ex1_author', timeKey: 'wa_ex1_time', bodyKey: 'wa_ex1_body' },
  { id: '2', side: 'out', authorKey: 'wa_ex2_author', timeKey: 'wa_ex2_time', bodyKey: 'wa_ex2_body' },
  { id: '3', side: 'in', authorKey: 'wa_ex3_author', timeKey: 'wa_ex3_time', highlightKey: 'wa_ex3_verse', bodyKey: 'wa_ex3_body', bilingualEnKey: 'wa_ex3_body_en' },
  { id: '4', side: 'out', authorKey: 'wa_ex4_author', timeKey: 'wa_ex4_time', bodyKey: 'wa_ex4_body' },
  { id: '5', side: 'in', authorKey: 'wa_ex5_author', timeKey: 'wa_ex5_time', bodyKey: 'wa_ex5_body' },
];

export default function CommunityGroupPreview() {
  const t = useTranslations('Community');
  const locale = useLocale();
  const joinHref = getWhatsAppGroupHref();

  return (
    <section className="py-16 sm:py-20" style={{ background: 'var(--church-cream-deep)' }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
          <div>
            <span className="badge-gold mb-4 inline-flex items-center gap-2">
              <BrandMark brand="whatsapp" size={16} />
              {t('wa_badge')}
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--church-text)] mb-3">
              {t('wa_title')}
            </h2>
            <p className="text-[var(--church-text-mid)] text-sm sm:text-base leading-relaxed mb-6">
              {t('wa_desc')}
            </p>
            <ul className="space-y-2.5 mb-8 text-sm text-[var(--church-text-soft)]">
              {(['wa_point1', 'wa_point2', 'wa_point3', 'wa_point4'] as const).map((k) => (
                <li key={k} className="flex gap-2">
                  <span className="text-[var(--church-gold)] mt-0.5">•</span>
                  <span>{t(k)}</span>
                </li>
              ))}
            </ul>
            <a
              href={joinHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white transition-transform hover:scale-[1.02]"
              style={{ background: '#25D366' }}
            >
              <BrandMark brand="whatsapp" size={20} />
              {t('wa_join')}
            </a>
            <p className="text-[11px] text-[var(--church-text-soft)] mt-4 leading-relaxed max-w-md">
              {t('wa_disclaimer')}
            </p>
          </div>

          {/* Aperçu style conversation */}
          <div
            className="rounded-2xl overflow-hidden shadow-xl border border-black/10 max-w-md mx-auto lg:mx-0 lg:ml-auto w-full"
            style={{ background: '#0b141a' }}
          >
            <div
              className="px-4 py-3 flex items-center gap-3 border-b border-white/10"
              style={{ background: '#1f2c34' }}
            >
              <div className="w-9 h-9 rounded-full overflow-hidden bg-[#2a3942] flex items-center justify-center">
                <BrandMark brand="whatsapp" size={22} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-white text-sm font-semibold truncate">{t('wa_chat_title')}</p>
                <p className="text-emerald-400/90 text-[11px]">{t('wa_chat_sub')}</p>
              </div>
            </div>

            <div
              className="px-3 py-4 space-y-3 max-h-[420px] overflow-y-auto"
              style={{
                background: '#efeae2',
                backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23d4cdc4\' fill-opacity=\'0.35\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
              }}
            >
              {MESSAGES.map((m) => {
                const isOut = m.side === 'out';
                return (
                  <div key={m.id} className={`flex ${isOut ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[88%] rounded-lg px-3 py-2 shadow-sm ${isOut ? 'rounded-tr-none' : 'rounded-tl-none'}`}
                      style={{
                        background: isOut ? '#d9fdd3' : '#ffffff',
                        border: '1px solid rgba(0,0,0,0.04)',
                      }}
                    >
                      {!isOut && (
                        <p className="text-[11px] font-semibold mb-0.5" style={{ color: '#06cf9c' }}>
                          {t(m.authorKey as any)}
                        </p>
                      )}
                      {m.highlightKey && (
                        <p className="text-[12px] font-medium text-[#111b21] mb-1 whitespace-pre-line">
                          {t(m.highlightKey as any)}
                        </p>
                      )}
                      <p className="text-[13px] leading-snug text-[#111b21] whitespace-pre-line">
                        {t(m.bodyKey as any)}
                      </p>
                      {m.bilingualEnKey && locale === 'fr' && (
                        <p className="text-[12px] leading-snug text-[#667781] mt-2 pt-2 border-t border-black/5 italic">
                          {t(m.bilingualEnKey as any)}
                        </p>
                      )}
                      {m.bilingualEnKey && locale === 'en' && (
                        <p className="text-[12px] leading-snug text-[#667781] mt-2 pt-2 border-t border-black/5">
                          {t('wa_bilingual_note')}
                        </p>
                      )}
                      <p className="text-[10px] text-[#667781] text-right mt-1">{t(m.timeKey as any)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
