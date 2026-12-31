import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import CityExplorer from '@/components/CityExplorer';
import PageHeader from '@/components/PageHeader';
import { pageMetadata } from '@/lib/seo';
import { church } from '@/lib/site-config';
import { documents } from '@/lib/site-images';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).locale, 'network', '/network');
}

const cities = [
  { id: 'yaounde', lat: 3.867, lng: 11.5167, regionId: 'centre', side: 'right', label: 'ours' },
  { id: 'buea', lat: 4.1527, lng: 9.241, regionId: 'sud-ouest', side: 'left', label: 'hq' },
  { id: 'douala', lat: 4.0511, lng: 9.7679, regionId: 'littoral', side: 'right', label: null },
  { id: 'bamenda', lat: 5.9631, lng: 10.1591, regionId: 'nord-ouest', side: 'right', label: null },
] as const;

const range = (length: number) => Array.from({ length }, (_, index) => index + 1);

export default async function NetworkPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Network');
  const list = (prefix: string, length: number) => range(length).map((n) => t(`${prefix}${n}` as 'v1'));

  return (
    <>
      <PageHeader title={t('title')} lead={t('lead')} photo="temple" focus="54% 50%" />

      <section className="container-page section">
        <h2>{t('cities_title')}</h2>
        <CityExplorer
          mapLabel={t('map_label')}
          cities={cities.map((city) => ({
            ...city,
            name: t(city.id),
            region: t(`${city.id}_region`),
            text: t(`${city.id}_text`, { number: church.nationalPoBox }),
            label: city.label && t(city.label),
          }))}
        />
        <p className="mt-6">
          <Link href={`/${locale}/contact`} className="link">
            {t('contact_link')}
          </Link>
        </p>
      </section>

      <section className="border-t border-line bg-paper">
        <div className="container-page section grid gap-x-16 gap-y-12 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <h2>{t('values_title')}</h2>
            <ol className="mt-6 list-decimal gap-x-12 space-y-2.5 pl-7 marker:font-heading marker:font-bold marker:text-brand sm:columns-2">
              {list('v', 14).map((value) => (
                <li key={value} className="break-inside-avoid pl-1">
                  {value}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2>{t('do_title')}</h2>
            <ul className="mt-6 list-disc space-y-2.5 pl-5 marker:text-brand">
              {list('d', 7).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="container-page section">
        <h2>{t('policy_title')}</h2>
        <p className="mt-3 max-w-3xl text-lg text-ink-soft">{t('policy_intro')}</p>
        <div className="mt-8 grid gap-x-16 gap-y-10 md:grid-cols-2">
          {(['women', 'men'] as const).map((group) => (
            <div key={group} className="border-t border-line pt-6">
              <h3>{t(`policy_${group}_title`)}</h3>
              <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-brand">
                {list(group === 'women' ? 'policy_w' : 'policy_m', 5).map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-8">
          <a href={documents.upciPolicyFr} download className="link">
            {t('policy_download')}
          </a>
        </p>
      </section>
    </>
  );
}
