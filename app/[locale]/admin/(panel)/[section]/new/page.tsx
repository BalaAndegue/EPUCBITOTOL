import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ItemForm from '@/components/admin/ItemForm';
import { getItem } from '@/lib/admin-content';
import { isSection, sections } from '@/lib/admin-sections';

type Props = { params: { section: string }; searchParams: { copy?: string | string[] } };

export function generateMetadata({ params }: Props): Metadata {
  return { title: isSection(params.section) ? sections[params.section].add : 'Page introuvable' };
}

export default async function NewItemPage({ params: { section }, searchParams }: Props) {
  if (!isSection(section)) notFound();
  const copy = sections[section].copy && typeof searchParams.copy === 'string' ? searchParams.copy : null;
  return <ItemForm key={copy ?? 'nouveau'} slug={section} item={null} model={copy ? await getItem(section, copy) : null} />;
}
