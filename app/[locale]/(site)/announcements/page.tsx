import { getTranslations, setRequestLocale } from 'next-intl/server';
import AttachedFiles from '@/components/AttachedFiles';
import BrandMark from '@/components/BrandMark';
import ClientMessages from '@/components/ClientMessages';
import PageHeader from '@/components/PageHeader';
import { getAnnouncements } from '@/lib/content';
import { formatDate } from '@/lib/dates';
import { pick } from '@/lib/i18n-pick';
import { pageMetadata } from '@/lib/seo';
import { getWhatsAppGroupHref, getWhatsAppShareHref } from '@/lib/site-links';
import { getSiteUrl } from '@/lib/site-url';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).locale, 'announcements', '/announcements');
}

export default async function AnnouncementsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, common] = await Promise.all([getTranslations('Announcements'), getTranslations('Common')]);
  const announcements = await getAnnouncements(40);
  const pageUrl = `${getSiteUrl()}/${locale}/announcements`;

  return (
    <ClientMessages namespaces={['Gallery']}>
      <PageHeader title={t('title')} lead={t('lead')} photo="culte" focus="30% 60%" />

      <div className="container-page section">
        {announcements === null || announcements.length === 0 ? (
          <p className="text-lg text-ink-soft">{announcements === null ? common('unavailable') : t('empty')}</p>
        ) : (
          <ul className="max-w-3xl">
            {announcements.map((item) => {
              const title = pick(item.title, item.title_en, locale);
              return (
                <li key={item.id} id={item.id} className="border-t border-line py-9 first:border-t-0 first:pt-0">
                  <article>
                    {item.isUrgent && <span className="tag tag-urgent mb-3">{t('urgent')}</span>}
                    <h2 className="text-2xl">{title}</h2>
                    <p className="mt-1 text-ink-soft">{t('published', { date: formatDate(item.createdAt, locale) })}</p>
                    <p className="mt-4 whitespace-pre-line">{pick(item.content, item.content_en, locale)}</p>
                    <AttachedFiles files={item.files} title={title} />
                    <p className="mt-5">
                      <a
                        href={getWhatsAppShareHref(`${title}\n${pageUrl}#${item.id}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link inline-flex items-center gap-2"
                      >
                        <BrandMark brand="whatsapp" size={20} />
                        {t('share')}
                      </a>
                    </p>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <section className="border-t border-line bg-paper">
        <div className="container-page flex flex-col items-start justify-between gap-6 py-12 sm:flex-row sm:items-center">
          <div>
            <h2>{t('wa_title')}</h2>
            <p className="mt-2 text-lg text-ink-soft">{t('wa_desc')}</p>
          </div>
          <a href={getWhatsAppGroupHref()} target="_blank" rel="noopener noreferrer" className="btn btn-primary shrink-0">
            <BrandMark brand="whatsapp" size={20} />
            {common('whatsapp_join')}
          </a>
        </div>
      </section>
    </ClientMessages>
  );
}
