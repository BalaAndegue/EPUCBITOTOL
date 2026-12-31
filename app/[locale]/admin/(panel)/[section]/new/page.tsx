import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ItemForm from '@/components/admin/ItemForm';
import { getItem } from '@/lib/admin-content';
import { isSection, sections } from '@/lib/admin-sections';

type Props = { params: Promise<{ section: string }>; searchParams: Promise<{ copy?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  return { title: isSection(section) ? sections[section].add : 'Page introuvable' };
}

export default async function NewItemPage({ params, searchParams }: Props) {
  const [{ section }, { copy: wanted }] = await Promise.all([params, searchParams]);
  if (!isSection(section)) notFound();
  const copy = sections[section].copy && typeof wanted === 'string' ? wanted : null;
  return <ItemForm key={copy ?? 'nouveau'} slug={section} item={null} model={copy ? await getItem(section, copy) : null} />;
}
