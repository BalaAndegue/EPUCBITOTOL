import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ItemForm from '@/components/admin/ItemForm';
import { getItem } from '@/lib/admin-content';
import { isSection, sections } from '@/lib/admin-sections';

type Props = { params: { section: string; id: string } };

export function generateMetadata({ params }: Props): Metadata {
  return { title: isSection(params.section) ? sections[params.section].edit : 'Page introuvable' };
}

export default async function EditItemPage({ params: { section, id } }: Props) {
  if (!isSection(section)) notFound();
  const item = await getItem(section, id);
  if (!item) notFound();
  return <ItemForm key={id} slug={section} item={item} />;
}
