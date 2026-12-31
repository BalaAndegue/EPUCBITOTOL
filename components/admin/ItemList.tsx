/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { publishItem, removeItem, type ActionResult } from '@/app/actions/admin';
import ConfirmButton from '@/components/admin/ConfirmButton';
import type { Row } from '@/lib/admin-content';
import { sections, type SectionSlug } from '@/lib/admin-sections';

const tones = { urgent: 'tag tag-urgent', soft: 'tag tag-soft', muted: 'tag border border-line text-ink-soft' };

const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export default function ItemList({ slug, rows }: { slug: SectionSlug; rows: Row[] }) {
  const router = useRouter();
  const section = sections[slug];
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const shown = rows.filter((row) => fold(`${row.heading} ${row.meta} ${row.excerpt ?? ''}`).includes(fold(query.trim())));

  const apply = async (action: Promise<ActionResult>, message: string) => {
    const result = await action.catch((): ActionResult => ({ ok: false, error: 'La connexion a échoué. Réessayez.' }));
    toast(result.ok ? message : result.error);
    router.refresh();
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">{section.title}</h1>
        <Link href={`/fr/admin/${slug}/new`} className="btn btn-primary">
          {section.add}
        </Link>
      </div>
      <p className="mt-2 max-w-2xl text-lg text-ink-soft">{section.intro}</p>

      {rows.length > 8 && (
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Chercher dans la liste"
          placeholder="Chercher"
          className="field mt-6 max-w-sm"
        />
      )}

      {shown.length === 0 ? (
        <p className="mt-8 rounded-lg border border-line bg-white p-6 text-lg">
          {rows.length === 0 ? section.empty : `Rien ne correspond à « ${query} ».`}
        </p>
      ) : (
        <ul className="mt-7 space-y-3">
          {shown.map((row) => (
            <li key={row.id} className="flex flex-col gap-4 rounded-lg border border-line bg-white p-4 md:flex-row md:items-center">
              <Link href={`/fr/admin/${slug}/${row.id}`} className="group flex min-w-0 flex-1 items-start gap-4">
                {row.thumb && (
                  <img src={row.thumb} alt="" loading="lazy" className="h-20 w-24 shrink-0 rounded-lg bg-brand-soft object-cover sm:w-28" />
                )}
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="break-words font-heading text-xl font-bold leading-snug group-hover:text-brand group-hover:underline">
                      {row.heading}
                    </span>
                    {row.published === false && <span className={tones.muted}>{slug === 'testimonials' ? 'À relire' : 'Brouillon'}</span>}
                    {row.tag && <span className={tones[row.tag.tone]}>{row.tag.label}</span>}
                  </span>
                  <span className="mt-0.5 block text-ink-soft">{row.meta}</span>
                  {row.excerpt && <span className="mt-1 line-clamp-2 block break-words">{row.excerpt}</span>}
                </span>
              </Link>

              <div className="flex flex-wrap gap-2 md:max-w-[17rem] md:justify-end">
                <Link href={`/fr/admin/${slug}/${row.id}`} className="btn btn-outline btn-sm">
                  Modifier
                  <span className="sr-only"> : {row.heading}</span>
                </Link>
                {row.published === false && (
                  <button
                    type="button"
                    disabled={busy === row.id}
                    onClick={async () => {
                      setBusy(row.id);
                      await apply(publishItem(slug, row.id, true), 'Publié sur le site.');
                      setBusy(null);
                    }}
                    className="btn btn-primary btn-sm"
                  >
                    Publier
                    <span className="sr-only"> : {row.heading}</span>
                  </button>
                )}
                {row.published !== false && row.href && (
                  <a href={row.href} target="_blank" className="btn btn-outline btn-sm">
                    Voir
                    <span className="sr-only"> sur le site : {row.heading}</span>
                  </a>
                )}
                {section.copy && (
                  <Link href={`/fr/admin/${slug}/new?copy=${row.id}`} className="btn btn-outline btn-sm">
                    Refaire
                    <span className="sr-only"> : {row.heading}</span>
                  </Link>
                )}
                <ConfirmButton
                  label="Supprimer"
                  about={row.heading}
                  question={`Supprimer « ${row.heading} » ?`}
                  detail="La suppression est définitive."
                  option={slug === 'testimonials' ? undefined : 'Supprimer aussi ses photos et ses fichiers, sauf ceux qui servent ailleurs.'}
                  confirm="Supprimer"
                  danger
                  onConfirm={(withFiles) => apply(removeItem(slug, row.id, withFiles), 'Supprimé.')}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
