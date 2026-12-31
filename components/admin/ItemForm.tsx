'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { saveItem } from '@/app/actions/admin';
import FilesField from '@/components/admin/FilesField';
import type { Item, Values } from '@/lib/admin-content';
import { sections, type InputField, type SectionSlug } from '@/lib/admin-sections';
import { formatDateTime } from '@/lib/dates';
import { extensionOf, type AttachedFile } from '@/lib/files';

const RichTextEditor = dynamic(() => import('@/components/admin/RichTextEditor'), {
  ssr: false,
  loading: () => <div className="field min-h-[20rem]" aria-busy="true" />,
});

type Props = {
  slug: SectionSlug;
  /** null : nouveau contenu. */
  item: Item | null;
  /** Contenu dont on repart pour en créer un autre. */
  model?: Item | null;
};

type Content = { values: Values; files: AttachedFile[] };
type Backup = Content & { at: string };

export default function ItemForm({ slug, item, model = null }: Props) {
  const router = useRouter();
  const section = sections[slug];
  const back = `/fr/admin/${slug}`;
  const storageKey = `epuc-brouillon:${slug}:${item?.id ?? 'nouveau'}`;

  const [content, setContent] = useState<Content>({
    values: item?.values ?? (model ? { ...model.values, date: '' } : {}),
    files: item?.files ?? model?.files ?? [],
  });
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(0);
  const [saving, setSaving] = useState<'publish' | 'draft' | null>(null);
  const [error, setError] = useState('');
  const [found, setFound] = useState<Backup | null>(null);
  /** Change pour recharger l'éditeur de texte quand on reprend un texte retrouvé. */
  const [revision, setRevision] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const live = item !== null && item.published;
  const englishFilled = section.english.some(({ name }) => Boolean(content.values[name]));

  useEffect(() => heading.current?.focus(), []);

  // Un texte non enregistré survit à une page fermée, à une session expirée ou à un téléphone éteint.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      // Après l'affichage seulement : le serveur ne connaît pas ce qui est gardé sur cet appareil.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setFound(JSON.parse(saved));
    } catch {
      // Stockage du navigateur bloqué : rien à retrouver.
    }
  }, [storageKey]);

  useEffect(() => {
    if (!dirty) return;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(storageKey, JSON.stringify({ ...content, at: new Date().toISOString() }));
      } catch {
        // Stockage du navigateur bloqué ou plein.
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [content, dirty, storageKey]);

  useEffect(() => {
    if (busy === 0) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [busy]);

  const forget = () => {
    setFound(null);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Rien à effacer.
    }
  };

  const setValue = (name: string, value: Values[string]) => {
    setDirty(true);
    setContent((current) => ({ ...current, values: { ...current.values, [name]: value } }));
  };

  const setFiles = useCallback((update: (files: AttachedFile[]) => AttachedFile[]) => {
    setDirty(true);
    setContent((current) => ({ ...current, files: update(current.files) }));
  }, []);

  const save = async (published: boolean) => {
    if (!form.current?.reportValidity()) return;
    setSaving(published ? 'publish' : 'draft');
    setError('');
    const all = [...section.fields, ...section.english].filter((field): field is InputField => field.type !== 'files');
    const values = Object.fromEntries(
      all.map(({ name, type }) => [name, content.values[name] ?? (type === 'checkbox' ? false : type === 'richtext' ? null : '')])
    );
    const files = content.files.map(({ id, caption, lang }) => ({ id, caption: caption ?? '', lang }));

    const result = await saveItem(slug, item?.id ?? null, { values, files, published }).catch(() => null);
    if (result?.ok) {
      setDirty(false);
      forget();
      toast(!section.draft ? 'Enregistré.' : !published ? 'Gardé en brouillon.' : live ? 'Enregistré. Le site est à jour.' : 'Publié sur le site.');
      router.push(back);
      router.refresh();
      return;
    }
    setSaving(null);
    setError(result?.error ?? 'La connexion a échoué. Votre texte est gardé sur cet appareil : réessayez.');
  };

  const documents = content.files
    .filter((file) => extensionOf(file.url) === 'docx')
    .map((file) => ({ name: file.caption || file.name, url: file.url }));

  const renderInput = (field: InputField) => {
    const id = `champ-${field.name}`;
    const hint = field.hint ? `${id}-aide` : undefined;
    const value = content.values[field.name];

    if (field.type === 'checkbox') {
      return (
        <div key={field.name} className="sm:col-span-2">
          <label className="flex min-h-[2.75rem] items-center gap-3 font-semibold">
            <input
              type="checkbox"
              checked={value === true}
              onChange={(event) => setValue(field.name, event.target.checked)}
              aria-describedby={hint}
              className="h-5 w-5 accent-brand"
            />
            {field.label}
          </label>
          {field.hint && (
            <p id={hint} className="field-hint mt-0">
              {field.hint}
            </p>
          )}
        </div>
      );
    }

    const label = (
      <>
        {field.label}
        {!field.required && <span className="font-normal text-ink-soft"> (facultatif)</span>}
      </>
    );
    const help = field.hint && (
      <p id={hint} className="field-hint">
        {field.hint}
      </p>
    );

    if (field.type === 'richtext') {
      return (
        <div key={field.name} className="sm:col-span-2">
          <p className="label">{label}</p>
          {field.hint && (
            <p id={hint} className="-mt-1 mb-3 text-ink-soft">
              {field.hint}
            </p>
          )}
          <RichTextEditor
            key={revision}
            id={id}
            label={field.label}
            describedBy={hint}
            value={typeof value === 'object' ? value : null}
            onChange={(next) => setValue(field.name, next)}
            documents={documents}
          />
        </div>
      );
    }

    const shared = {
      id,
      name: field.name,
      required: field.required,
      maxLength: field.maxLength,
      value: typeof value === 'string' ? value : '',
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValue(field.name, event.target.value),
      'aria-describedby': hint,
      className: 'field',
    };
    return (
      <div key={field.name} className={field.half ? undefined : 'sm:col-span-2'}>
        <label htmlFor={id} className="label">
          {label}
        </label>
        {field.type === 'textarea' ? <textarea rows={6} {...shared} /> : <input type={field.type} {...shared} />}
        {help}
      </div>
    );
  };

  return (
    <>
      <p>
        <Link href={back} className="link">
          {section.title}
        </Link>
      </p>
      <h1 ref={heading} tabIndex={-1} className="mt-3 text-3xl focus:outline-none">
        {item ? section.edit : section.add}
      </h1>
      {item && section.draft && (
        <p className="mt-2 text-lg text-ink-soft">{live ? 'Visible sur le site.' : 'Brouillon : les visiteurs ne le voient pas.'}</p>
      )}

      {found && !dirty && (
        <div role="status" className="mt-6 border-l-[6px] border-gold bg-brand-soft p-5">
          <p className="font-semibold">Une saisie non enregistrée du {formatDateTime(found.at, 'fr')} a été retrouvée sur cet appareil.</p>
          <p className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setContent({ values: found.values, files: found.files });
                setRevision((value) => value + 1);
                setDirty(true);
                setFound(null);
              }}
              className="btn btn-primary btn-sm"
            >
              La reprendre
            </button>
            <button type="button" onClick={forget} className="btn btn-outline btn-sm">
              L’effacer
            </button>
          </p>
        </div>
      )}

      <form
        ref={form}
        onSubmit={(event) => {
          event.preventDefault();
          void save(true);
        }}
        onKeyDown={(event) => {
          // La touche Entrée ne publie pas : seul le bouton le fait.
          if (event.key === 'Enter' && event.target instanceof HTMLInputElement) event.preventDefault();
        }}
        className="mt-7"
      >
        <div className="grid grid-cols-1 gap-x-6 gap-y-7 rounded-lg border border-line bg-white p-4 sm:grid-cols-2 sm:p-8">
          {section.fields.map((field) =>
            field.type === 'files' ? (
              <div key={field.name} className="sm:col-span-2">
                <FilesField field={field} value={content.files} onChange={setFiles} onBusy={setBusy} />
              </div>
            ) : (
              renderInput(field)
            )
          )}
        </div>

        <details open={englishFilled || undefined} className="mt-5 rounded-lg border border-line bg-white">
          <summary className="cursor-pointer px-4 py-4 font-semibold text-brand sm:px-8">Version anglaise (facultatif)</summary>
          <div className="grid grid-cols-1 gap-x-6 gap-y-7 border-t border-line p-4 sm:grid-cols-2 sm:p-8">
            <p className="text-ink-soft sm:col-span-2">Ce que vous laissez vide s’affiche en français sur les pages anglaises.</p>
            {section.english.map(renderInput)}
          </div>
        </details>

        <div className="sticky bottom-0 z-10 mt-6 border-t-2 border-gold bg-page py-3 sm:py-4">
          {error && (
            <p role="alert" className="mb-4 border-l-4 border-danger pl-3 font-semibold text-danger">
              {error}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={saving !== null || busy > 0} className="btn btn-primary">
              {saving === 'publish' ? (
                'Enregistrement'
              ) : live || !section.draft ? (
                'Enregistrer'
              ) : (
                <>
                  Publier<span className="hidden sm:inline"> sur le site</span>
                </>
              )}
            </button>
            {section.draft && (
              <button type="button" disabled={saving !== null || busy > 0} onClick={() => save(false)} className="btn btn-outline">
                {saving === 'draft' ? 'Enregistrement' : live ? 'Retirer du site' : 'Garder en brouillon'}
              </button>
            )}
            <Link href={back} className="hidden min-h-[2.75rem] px-2 py-2.5 font-semibold hover:underline sm:block">
              Annuler
            </Link>
            {busy > 0 && (
              <p className="text-ink-soft">
                {busy === 1 ? 'Un fichier est en cours d’envoi.' : `${busy} fichiers sont en cours d’envoi.`}
              </p>
            )}
          </div>
        </div>
      </form>
    </>
  );
}
