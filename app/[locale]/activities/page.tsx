import { getTranslations, setRequestLocale } from 'next-intl/server';
import ActivitiesClient from '@/components/ActivitiesClient';
import { getDepartments } from '@/app/actions/departments';

export default async function ActivitiesPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'Activities' });

  const res = await getDepartments();
  const departments = res.success && res.data ? res.data : [];

  const emptyDepartmentsLabel =
    locale === 'en' ? 'No departments listed yet.' : 'Aucun département pour le moment.';

  return (
    <ActivitiesClient
      locale={locale}
      departments={departments}
      emptyDepartmentsLabel={emptyDepartmentsLabel}
    />
  );
}
