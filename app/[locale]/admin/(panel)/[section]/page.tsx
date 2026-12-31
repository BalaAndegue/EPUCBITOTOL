import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ItemList from '@/components/admin/ItemList';
import { listItems } from '@/lib/admin-content';
import { isSection, sections } from '@/lib/admin-sections';

type Props = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  return { title: isSection(section) ? sections[section].title : 'Page introuvable' };
}

export default async function SectionPage({ params }: Props) {
  const { section } = await params;
  if (!isSection(section)) notFound();
  return <ItemList slug={section} rows={await listItems(section)} />;
}
