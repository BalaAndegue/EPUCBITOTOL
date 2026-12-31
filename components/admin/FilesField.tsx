/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useId, useRef, useState } from 'react';
import FileBrowser from '@/components/admin/FileBrowser';
import FileTile from '@/components/admin/FileTile';
import Icon from '@/components/Icon';
import type { LibraryFile } from '@/lib/admin-content';
import type { FilesFieldConfig } from '@/lib/admin-sections';
import { extensionOf, formatSize, type AttachedFile, type FileInfo } from '@/lib/files';
import { acceptFor, FileProblem } from '@/lib/prepare-file';
import { uploadFile, type UploadStep } from '@/lib/upload';

type Props = {
  field: FilesFieldConfig;
  value: AttachedFile[];
  onChange: (update: (files: AttachedFile[]) => AttachedFile[]) => void;
  /** Nombre d'envois en cours : le formulaire attend qu'ils finissent. */
  onBusy: (count: number) => void;
};

type Pending = { key: number; source: File; picture: string | null; step: UploadStep; error: string | null };

const SIMULTANEOUS = 3;
const isVisual = (file: { kind: string }) => file.kind === 'image' || file.kind === 'video';

/** Langue indiquée dans le nom : « Lecon_FR.docx », « Lesson English.pdf ». */
function guessLanguage(name: string): 'fr' | 'en' | null {
  if (/(^|[^a-z])(en|eng|english|anglais)([^a-z]|$)/i.test(name)) return 'en';
  if (/(^|[^a-z])(fr|fra|french|francais|français)([^a-z]|$)/i.test(name)) return 'fr';
  return null;
}

export default function FilesField({ field, value, onChange, onBusy }: Props) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const library = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState<Pending[]>([]);
  const [browsing, setBrowsing] = useState(false);
  const [picked, setPicked] = useState<LibraryFile[]>([]);
  const [over, setOver] = useState(false);
  const [dragged, setDragged] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const counter = useRef(0);
  const running = useRef(0);
  const queue = useRef<Pending[]>([]);
  /** Rang de sélection des fichiers envoyés ici : ils gardent cet ordre même s'ils arrivent en désordre. */
  const ranks = useRef(new Map<string, number>());

  const max = field.max ?? 200;
  const waiting = pending.filter(({ error }) => !error).length;
  /** Une seule photo : la nouvelle remplace l'ancienne. */
  const single = max === 1;
  const room = single ? 1 - waiting : max - value.length - waiting;
  const visual = value.filter(isVisual);
  const others = value.filter((file) => !isVisual(file));

  useEffect(() => onBusy(waiting), [waiting, onBusy]);

  const patch = (key: number, change: Partial<Pending>) =>
    setPending((items) => items.map((item) => (item.key === key ? { ...item, ...change } : item)));

  const forget = (key: number) =>
    setPending((items) =>
      items.filter((item) => {
        if (item.key !== key) return true;
        if (item.picture) URL.revokeObjectURL(item.picture);
        return false;
      })
    );

  const attach = (files: FileInfo[], rank?: number) =>
    onChange((current) => {
      const added = files
        .filter((file) => !current.some((item) => item.id === file.id))
        .map((file) => ({
          ...file,
          caption: null,
          lang: field.byLanguage && !isVisual(file) ? guessLanguage(file.name) : null,
        }));
      if (single) return added.length > 0 ? added.slice(0, 1) : current;
      const later = rank === undefined ? -1 : current.findIndex((file) => (ranks.current.get(file.id) ?? -1) > rank);
      return later < 0 ? [...current, ...added] : [...current.slice(0, later), ...added, ...current.slice(later)];
    });

  const work = async () => {
    if (running.current >= SIMULTANEOUS) return;
    const item = queue.current.shift();
    if (!item) return;
    running.current += 1;
    try {
      const file = await uploadFile(item.source, field.kinds, (step) => patch(item.key, { step }));
      ranks.current.set(file.id, item.key);
      attach([file], item.key);
      forget(item.key);
    } catch (error) {
      if (!(error instanceof FileProblem)) console.error(error);
      patch(item.key, { error: error instanceof FileProblem ? error.message : 'Ce fichier n’a pas pu être envoyé. Réessayez.' });
    } finally {
      running.current -= 1;
      void work();
    }
  };

  const start = (items: Pending[]) => {
    queue.current.push(...items);
    items.forEach(() => void work());
  };

  const add = (list: FileList | null) => {
    const chosen = Array.from(list ?? []);
    if (chosen.length === 0) return;
    const accepted = chosen.slice(0, Math.max(0, room));
    setMessage(
      accepted.length < chosen.length
        ? single
          ? 'Une seule photo est possible ici : la première a été gardée.'
          : `La limite est de ${max} fichiers : ${chosen.length - accepted.length} n’ont pas été ajoutés.`
        : ''
    );
    const items = accepted.map((source): Pending => {
      counter.current += 1;
      return {
        key: counter.current,
        source,
        picture: source.type.startsWith('image/') ? URL.createObjectURL(source) : null,
        step: { label: 'En attente', ratio: null },
        error: null,
      };
    });
    setPending((current) => [...current, ...items]);
    start(items);
  };

  const retry = (item: Pending) => {
    patch(item.key, { error: null, step: { label: 'En attente', ratio: null } });
    start([item]);
  };

  const change = (fileId: string, values: Partial<AttachedFile>) =>
    onChange((files) => files.map((file) => (file.id === fileId ? { ...file, ...values } : file)));

  const remove = (fileId: string) => onChange((files) => files.filter((file) => file.id !== fileId));

  /** Place un fichier avant un autre du même groupe. */
  const place = (fileId: string, target: string) =>
    onChange((files) => {
      const from = files.findIndex((file) => file.id === fileId);
      const to = files.findIndex((file) => file.id === target);
      if (from < 0 || to < 0 || from === to) return files;
      const next = [...files];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });

  const move = (group: AttachedFile[], index: number, by: -1 | 1) => {
    const neighbour = group[index + by];
    if (neighbour) place(group[index].id, neighbour.id);
  };

  const openLibrary = () => {
    setPicked([]);
    setBrowsing(true);
    library.current?.showModal();
  };

  const small = 'flex min-h-[2.5rem] min-w-[2.5rem] items-center justify-center rounded-lg hover:bg-brand-soft disabled:opacity-30';

  return (
    <fieldset
      className="min-w-0"
      aria-describedby={`${id}-aide`}
      onDragOver={(event) => {
        if (dragged || !event.dataTransfer.types.includes('Files')) return;
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        if (dragged) return;
        event.preventDefault();
        setOver(false);
        add(event.dataTransfer.files);
      }}
    >
      <legend className="label">
        {field.label}
        {!field.main && <span className="font-normal text-ink-soft"> (facultatif)</span>}
      </legend>
      <div className={`rounded-lg border-2 border-dashed p-3 sm:p-5 ${over ? 'border-brand bg-brand-soft' : 'border-[#b5a6c6] bg-paper'}`}>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={room <= 0} onClick={() => input.current?.click()} className="btn btn-primary">
            {!single ? 'Choisir des fichiers' : value.length > 0 ? 'Changer la photo' : 'Choisir une photo'}
          </button>
          <button type="button" disabled={room <= 0} onClick={openLibrary} className="btn btn-outline">
            Fichiers déjà envoyés
          </button>
        </div>
        <p id={`${id}-aide`} className="mt-3 text-ink-soft">
          {field.hint} Le site allège lui-même les photos et les vidéos.
        </p>
        <input
          ref={input}
          type="file"
          aria-label={`Choisir : ${field.label}`}
          multiple={!single}
          accept={acceptFor(field.kinds)}
          tabIndex={-1}
          className="sr-only"
          onChange={(event) => {
            add(event.target.files);
            event.target.value = '';
          }}
        />

        {(visual.length > 0 || pending.length > 0) && (
          <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {visual.map((file, index) => (
              <li
                key={file.id}
                onDragOver={(event) => {
                  if (!dragged) return;
                  event.preventDefault();
                  if (dragged !== file.id && visual.some(({ id: other }) => other === dragged)) place(dragged, file.id);
                }}
                className={`flex gap-3 rounded-lg border border-line bg-white p-1.5 sm:flex-col sm:gap-1.5 ${dragged === file.id ? 'opacity-50' : ''}`}
              >
                <span
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = 'move';
                    setDragged(file.id);
                  }}
                  onDragEnd={() => setDragged(null)}
                  className="relative block w-28 shrink-0 cursor-grab sm:w-auto"
                >
                  <FileTile file={file} className="aspect-[4/3]" />
                  {index === 0 && !single && <span className="tag tag-soft absolute left-1.5 top-1.5">Couverture</span>}
                </span>
                <span className="block min-w-0 flex-1">
                  <input
                    type="text"
                    value={file.caption ?? ''}
                    maxLength={300}
                    onChange={(event) => change(file.id, { caption: event.target.value || null })}
                    aria-label={`Légende de la photo ${index + 1}`}
                    placeholder="Légende"
                    className="w-full rounded border border-transparent bg-paper px-2 py-1.5 placeholder:text-[#6b6176] focus:border-brand"
                  />
                  <span className="mt-1 flex items-center justify-between">
                    <span className={single ? 'hidden' : 'flex'}>
                      <button type="button" disabled={index === 0} onClick={() => move(visual, index, -1)} aria-label={`Avancer la photo ${index + 1}`} className={small}>
                        <Icon name="previous" className="h-4 w-4 rotate-90 sm:rotate-0" />
                      </button>
                      <button type="button" disabled={index === visual.length - 1} onClick={() => move(visual, index, 1)} aria-label={`Reculer la photo ${index + 1}`} className={small}>
                        <Icon name="next" className="h-4 w-4 rotate-90 sm:rotate-0" />
                      </button>
                    </span>
                    <button type="button" onClick={() => remove(file.id)} aria-label={`Retirer la photo ${index + 1}`} className="min-h-[2.5rem] rounded-lg px-2 font-semibold text-danger hover:underline">
                      Retirer
                    </button>
                  </span>
                </span>
              </li>
            ))}

            {pending.map((item) => (
              <li key={item.key} className={`flex gap-3 rounded-lg border bg-white p-1.5 sm:flex-col sm:gap-1.5 ${item.error ? 'border-danger' : 'border-line'}`}>
                <span className="relative flex aspect-[4/3] w-28 shrink-0 items-center justify-center self-start overflow-hidden rounded-lg bg-brand-soft sm:w-full">
                  {item.picture ? (
                    <img src={item.picture} alt="" className="h-full w-full object-cover opacity-50" />
                  ) : (
                    <span className="font-heading text-xl font-bold uppercase text-brand">{extensionOf(item.source.name)}</span>
                  )}
                  {!item.error && (
                    <span className="absolute inset-x-0 bottom-0 h-2 bg-white">
                      <span className="block h-full bg-brand transition-[width]" style={{ width: `${Math.round((item.step.ratio ?? 0) * 100)}%` }} />
                    </span>
                  )}
                </span>
                <span className="block min-w-0 flex-1">
                  <span className="block truncate px-1">{item.source.name}</span>
                  {item.error ? (
                    <span role="alert" className="block px-1 pb-1">
                      <span className="block text-danger">{item.error}</span>
                      <button type="button" onClick={() => retry(item)} className="link mr-4 min-h-[2.5rem]">
                        Réessayer
                      </button>
                      <button type="button" onClick={() => forget(item.key)} className="min-h-[2.5rem] font-semibold">
                        Retirer
                      </button>
                    </span>
                  ) : (
                    <span className="block px-1 pb-1 text-ink-soft">
                      {item.step.label}
                      {item.step.ratio !== null && ` ${Math.round(item.step.ratio * 100)} %`}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}

        {others.length > 0 && (
          <ul className="mt-5 space-y-3">
            {others.map((file, index) => (
              <li key={file.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-line bg-white p-3">
                <FileTile file={file} className="h-14 w-16 shrink-0" />
                <span className="min-w-[10rem] flex-1">
                  <input
                    type="text"
                    value={file.caption ?? file.name}
                    maxLength={300}
                    onChange={(event) => change(file.id, { caption: event.target.value })}
                    aria-label={`Titre affiché du document ${index + 1}`}
                    className="field py-1.5"
                  />
                  <span className="field-hint block">
                    Titre affiché sur le site, {formatSize(file.size)}.{' '}
                    <a href={file.url} target="_blank" rel="noopener noreferrer" className="link">
                      Ouvrir
                    </a>
                  </span>
                </span>
                {field.byLanguage && (
                  <select
                    value={file.lang ?? ''}
                    onChange={(event) => change(file.id, { lang: event.target.value || null })}
                    aria-label={`Langue du document ${index + 1}`}
                    className="field w-auto py-1.5"
                  >
                    <option value="">Les deux langues</option>
                    <option value="fr">En français</option>
                    <option value="en">En anglais</option>
                  </select>
                )}
                <button type="button" onClick={() => remove(file.id)} aria-label={`Retirer le document ${index + 1}`} className="min-h-[2.5rem] px-2 font-semibold text-danger hover:underline">
                  Retirer
                </button>
              </li>
            ))}
          </ul>
        )}

        <p role="status" className={message ? 'mt-4 font-semibold' : 'sr-only'}>
          {message || (waiting > 0 ? `Envoi de ${waiting} fichiers` : '')}
        </p>
      </div>

      <dialog
        ref={library}
        aria-labelledby={`${id}-choix`}
        onClose={() => setBrowsing(false)}
        className="h-[min(48rem,calc(100dvh-1rem))] w-[min(64rem,calc(100vw-1rem))] rounded-lg bg-page p-0 text-ink"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
            <h2 id={`${id}-choix`} className="text-xl">
              Vos fichiers
            </h2>
            <button type="button" onClick={() => library.current?.close()} aria-label="Fermer" className={small}>
              <Icon name="close" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {browsing && (
              <FileBrowser
                kinds={field.kinds}
                selected={picked}
                onSelect={(files) => setPicked(files.slice(0, Math.max(0, room)))}
                exclude={value.map((file) => file.id)}
              />
            )}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line px-5 py-3">
            <button type="button" onClick={() => library.current?.close()} className="btn btn-outline btn-sm">
              Annuler
            </button>
            <button
              type="button"
              disabled={picked.length === 0}
              onClick={() => {
                attach(picked);
                library.current?.close();
              }}
              className="btn btn-primary btn-sm"
            >
              {picked.length > 1 ? `Ajouter ces ${picked.length} fichiers` : 'Ajouter ce fichier'}
            </button>
          </div>
        </div>
      </dialog>
    </fieldset>
  );
}
