import { getTranslations, setRequestLocale } from 'next-intl/server';
import ClientMessages from '@/components/ClientMessages';
import PageHeader from '@/components/PageHeader';
import SermonList from '@/components/SermonList';
import { getSermons } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).locale, 'messages', '/messages');
}

export default async function SermonsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, common] = await Promise.all([getTranslations('Messages'), getTranslations('Common')]);
  const sermons = await getSermons(300);

  return (
    <>
      <PageHeader title={t('title')} lead={t('lead')} photo="estrade" focus="46% 50%" />
      <div className="container-page section">
        {sermons === null || sermons.length === 0 ? (
          <p className="text-lg text-ink-soft">{sermons === null ? common('unavailable') : t('empty')}</p>
        ) : (
          <ClientMessages namespaces={['Messages', 'Gallery']}>
            <SermonList sermons={sermons} />
          </ClientMessages>
        )}
      </div>
    </>
  );
}
