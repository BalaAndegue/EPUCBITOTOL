import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ItemList from '@/components/admin/ItemList';
import { listItems } from '@/lib/admin-content';
import { isSection, sections } from '@/lib/admin-sections';

type Props = { params: { section: string } };

export function generateMetadata({ params }: Props): Metadata {
  return { title: isSection(params.section) ? sections[params.section].title : 'Page introuvable' };
}

export default async function SectionPage({ params: { section } }: Props) {
  if (!isSection(section)) notFound();
  return <ItemList slug={section} rows={await listItems(section)} />;
}
