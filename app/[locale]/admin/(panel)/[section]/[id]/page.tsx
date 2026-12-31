import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ItemForm from '@/components/admin/ItemForm';
import { getItem } from '@/lib/admin-content';
import { isSection, sections } from '@/lib/admin-sections';

type Props = { params: Promise<{ section: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  return { title: isSection(section) ? sections[section].edit : 'Page introuvable' };
}

export default async function EditItemPage({ params }: Props) {
  const { section, id } = await params;
  if (!isSection(section)) notFound();
  const item = await getItem(section, id);
  if (!item) notFound();
  return <ItemForm key={id} slug={section} item={item} />;
}
