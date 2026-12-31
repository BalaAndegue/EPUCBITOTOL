'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { removeFiles, renameFile } from '@/app/actions/admin';
import ConfirmButton from '@/components/admin/ConfirmButton';
import FileBrowser from '@/components/admin/FileBrowser';
import FilesField from '@/components/admin/FilesField';
import type { LibraryFile } from '@/lib/admin-content';
import type { FilesFieldConfig } from '@/lib/admin-sections';
import { fileKinds, formatSize, type AttachedFile } from '@/lib/files';

type Props = { use: { bytes: number; count: number; unused: number; limit: number } };

const sending: FilesFieldConfig = {
  name: 'files',
  type: 'files',
  label: 'Envoyer des fichiers',
  hint: 'Photos, vidéos courtes, sons, PDF, Word. Vous les ajouterez ensuite à une activité, une annonce ou une leçon.',
  kinds: [...fileKinds],
};

export default function FileLibrary({ use }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<LibraryFile[]>([]);
  const [version, setVersion] = useState(0);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState<AttachedFile[]>([]);

  const reload = () => {
    setVersion((value) => value + 1);
    router.refresh();
  };

  const used = selected.filter((file) => file.uses.length > 0).length;
  const share = Math.min(100, (use.bytes / use.limit) * 100);

  const rename = async (file: LibraryFile) => {
    const name = window.prompt('Nouveau nom du fichier', file.name)?.trim();
    if (!name || name === file.name) return;
    const result = await renameFile(file.id, name).catch(() => null);
    toast(result?.ok ? 'Fichier renommé.' : result?.error ?? 'La connexion a échoué. Réessayez.');
    reload();
  };

  const copy = async (file: LibraryFile) => {
    try {
      await navigator.clipboard.writeText(new URL(file.url, window.location.origin).href);
      toast('Lien copié.');
    } catch {
      window.prompt('Copiez ce lien :', new URL(file.url, window.location.origin).href);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Photos et fichiers</h1>
        <button type="button" onClick={() => setAdding((value) => !value)} aria-expanded={adding} className="btn btn-primary">
          {adding ? 'Fermer l’envoi' : 'Envoyer des fichiers'}
        </button>
      </div>
      <p className="mt-2 max-w-2xl text-lg text-ink-soft">Tout ce qui a été envoyé sur le site, et l’endroit où chaque fichier sert.</p>

      <div className="mt-6 max-w-md">
        <p className="font-semibold">
          {formatSize(use.bytes)} utilisés sur {formatSize(use.limit)}
          <span className="font-normal text-ink-soft">
            , {use.count > 1 ? `${use.count} fichiers` : `${use.count} fichier`}
          </span>
        </p>
        <div className="mt-2 h-2.5 overflow-hidden rounded bg-brand-soft">
          <div className="h-full bg-brand" style={{ width: `${Math.max(share, use.bytes > 0 ? 1 : 0)}%` }} />
        </div>
        {share > 80 && (
          <p className="mt-2 font-semibold text-danger">L’espace est presque plein. Supprimez les fichiers non utilisés ou les vidéos les plus lourdes.</p>
        )}
      </div>

      {adding && (
        <div className="mt-7 rounded-lg border border-line bg-white p-5 sm:p-8">
          <FilesField
            field={sending}
            value={added}
            onChange={(update) => {
              setAdded(update);
              reload();
            }}
            onBusy={() => undefined}
          />
        </div>
      )}

      <div className="mt-8">
        <FileBrowser
          kinds={[...fileKinds]}
          selected={selected}
          onSelect={setSelected}
          version={version}
          showUnused
          details={(file) => (
            <div className="px-1.5 pt-1.5">
              <p className="text-[0.9375rem]">
                {file.uses.length === 0 ? (
                  <span className="text-ink-soft">Ne sert nulle part</span>
                ) : (
                  file.uses.slice(0, 3).map(({ title, href }) => (
                    <Link key={href} href={href} className="link block truncate font-normal">
                      {title}
                    </Link>
                  ))
                )}
              </p>
              <p className="flex flex-wrap gap-x-3 text-[0.9375rem]">
                <a href={file.url} target="_blank" className="min-h-[2.25rem] py-1.5 font-semibold hover:underline">
                  Ouvrir
                </a>
                <button type="button" onClick={() => copy(file)} className="min-h-[2.25rem] py-1.5 font-semibold hover:underline">
                  Copier le lien
                </button>
                <button type="button" onClick={() => rename(file)} className="min-h-[2.25rem] py-1.5 font-semibold hover:underline">
                  Renommer
                </button>
              </p>
            </div>
          )}
        />
      </div>

      {selected.length > 0 && (
        <div className="sticky bottom-0 z-10 mt-6 flex flex-wrap items-center gap-3 border-t-2 border-gold bg-page py-4">
          <p className="mr-2 font-semibold">{selected.length > 1 ? `${selected.length} fichiers choisis` : '1 fichier choisi'}</p>
          <ConfirmButton
            label="Supprimer"
            about={`${selected.length} fichiers`}
            question={selected.length > 1 ? `Supprimer ces ${selected.length} fichiers ?` : `Supprimer « ${selected[0].name} » ?`}
            detail={
              used > 0
                ? `La suppression est définitive. ${used > 1 ? `${used} de ces fichiers sont affichés` : 'Un de ces fichiers est affiché'} sur le site : ils en disparaîtront aussi.`
                : 'La suppression est définitive. Ces fichiers ne servent nulle part sur le site.'
            }
            confirm="Supprimer"
            danger
            onConfirm={async () => {
              const ids = selected.map(({ id }) => id);
              const result = await removeFiles(ids).catch(() => null);
              toast(result?.ok ? (ids.length > 1 ? 'Fichiers supprimés.' : 'Fichier supprimé.') : result?.error ?? 'La connexion a échoué. Réessayez.');
              setSelected([]);
              setAdded((files) => files.filter(({ id }) => !ids.includes(id)));
              reload();
            }}
          />
          <button type="button" onClick={() => setSelected([])} className="btn btn-outline btn-sm">
            Ne rien choisir
          </button>
        </div>
      )}
    </>
  );
}
