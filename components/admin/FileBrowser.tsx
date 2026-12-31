'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import FileTile from '@/components/admin/FileTile';
import type { LibraryFile, LibraryPage } from '@/lib/admin-content';
import { formatSize, type FileKind } from '@/lib/files';

type Props = {
  /** Types proposés. */
  kinds: FileKind[];
  selected: LibraryFile[];
  onSelect: (files: LibraryFile[]) => void;
  /** Déjà dans le contenu : affichés mais non sélectionnables. */
  exclude?: string[];
  /** Change de valeur pour relire la liste. */
  version?: number;
  /** Complément sous chaque fichier. */
  details?: (file: LibraryFile) => React.ReactNode;
  showUnused?: boolean;
};

const kindNames: Record<FileKind, string> = { image: 'Photos', video: 'Vidéos', audio: 'Sons', document: 'Documents' };

/** Les fichiers déjà envoyés, avec recherche et sélection multiple. */
export default function FileBrowser({ kinds, selected, onSelect, exclude = [], version = 0, details, showUnused }: Props) {
  const [filter, setFilter] = useState<FileKind | 'all' | 'unused'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState<LibraryPage | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'more' | 'failed'>('loading');
  const request = useRef(0);
  const wanted = filter === 'all' || filter === 'unused' ? kinds.join(',') : filter;

  const load = useCallback(
    async (after: string | null) => {
      request.current += 1;
      const current = request.current;
      setState(after ? 'more' : 'loading');
      try {
        const query = new URLSearchParams({ kinds: wanted, search, unused: filter === 'unused' ? '1' : '', after: after ?? '' });
        const response = await fetch(`/api/admin/files?${query}`, { cache: 'no-store' });
        if (!response.ok) throw new Error(`Réponse ${response.status}`);
        const next: LibraryPage = await response.json();
        if (current !== request.current) return;
        setPage((previous) => (after && previous ? { files: [...previous.files, ...next.files], next: next.next } : next));
        setState('ready');
      } catch (error) {
        console.error(error);
        if (current === request.current) setState('failed');
      }
    },
    [wanted, search, filter]
  );

  useEffect(() => {
    const timer = setTimeout(() => void load(null), search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [load, search, version]);

  const toggle = (file: LibraryFile) =>
    onSelect(selected.some(({ id }) => id === file.id) ? selected.filter(({ id }) => id !== file.id) : [...selected, file]);

  const filters = [
    { value: 'all' as const, label: 'Tous' },
    ...(kinds.length > 1 ? kinds.map((kind) => ({ value: kind, label: kindNames[kind] })) : []),
    ...(showUnused ? [{ value: 'unused' as const, label: 'Non utilisés' }] : []),
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        {filters.length > 1 && (
          <div role="group" aria-label="Type de fichier" className="flex flex-wrap gap-1.5">
            {filters.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className="min-h-[2.75rem] rounded-lg border border-line bg-white px-3.5 font-semibold hover:bg-brand-soft aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white"
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Chercher un fichier par son nom"
          placeholder="Chercher par nom"
          className="field w-full sm:w-64"
        />
      </div>

      <div className="mt-5" aria-busy={state === 'loading'}>
        {state === 'failed' ? (
          <p role="alert" className="border-l-4 border-danger pl-3">
            La liste des fichiers ne répond pas.{' '}
            <button type="button" onClick={() => load(null)} className="link">
              Réessayer
            </button>
          </p>
        ) : !page ? (
          <p className="text-ink-soft">Chargement des fichiers</p>
        ) : page.files.length === 0 ? (
          <p className="text-lg text-ink-soft">
            {search ? `Aucun fichier ne s’appelle « ${search} ».` : filter === 'unused' ? 'Tous vos fichiers servent sur le site.' : 'Aucun fichier ici pour le moment.'}
          </p>
        ) : (
          <ul className={`grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 ${state === 'loading' ? 'opacity-50' : ''}`}>
            {page.files.map((file) => {
              const taken = exclude.includes(file.id);
              const checked = taken || selected.some(({ id }) => id === file.id);
              return (
                <li key={file.id} className="min-w-0">
                  <label
                    className={`block rounded-lg border-2 bg-white p-1.5 ${checked ? 'border-brand' : 'border-line hover:border-brand'} ${
                      taken ? 'opacity-60' : 'cursor-pointer'
                    } focus-within:outline focus-within:outline-[3px] focus-within:outline-brand`}
                  >
                    <span className="relative block">
                      <FileTile file={file} className="aspect-[4/3]" />
                      <span className="absolute left-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded bg-white">
                        <input type="checkbox" checked={checked} disabled={taken} onChange={() => toggle(file)} className="h-5 w-5 accent-brand" />
                      </span>
                    </span>
                    <span className="mt-2 block px-1 pb-1">
                      <span title={file.name} className="block truncate font-semibold leading-snug">
                        {file.name}
                      </span>
                      <span className="block truncate text-[0.9375rem] text-ink-soft">
                        {taken ? 'Déjà ajouté' : `${formatSize(file.size)}, ${file.date}`}
                      </span>
                    </span>
                  </label>
                  {details?.(file)}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {page?.next && state !== 'failed' && (
        <p className="mt-6">
          <button type="button" onClick={() => load(page.next)} disabled={state !== 'ready'} className="btn btn-outline btn-sm">
            {state === 'more' ? 'Chargement' : 'Afficher plus de fichiers'}
          </button>
        </p>
      )}
    </div>
  );
}
