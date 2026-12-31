/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { ActionResult } from '@/app/actions/admin';
import ConfirmButton from '@/components/admin/ConfirmButton';
import ImageField from '@/components/admin/ImageField';

export type Field = {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'date' | 'url' | 'checkbox' | 'image';
  required?: boolean;
  hint?: string;
  maxLength?: number;
  /** Occupe toute la largeur du formulaire. */
  wide?: boolean;
};

export type Row = {
  id: string;
  heading: string;
  meta: string;
  excerpt?: string;
  tag?: { label: string; tone: 'urgent' | 'soft' | 'muted' };
  cover?: string | null;
  published?: boolean;
  values: Record<string, string | boolean>;
};

type Props = {
  title: string;
  intro?: string;
  labels: { add: string; edit: string; empty: string; saved: string; deleted: string };
  fields: Field[];
  rows: Row[];
  save: (id: string | null, values: unknown) => Promise<ActionResult>;
  remove: (id: string) => Promise<ActionResult>;
  /** Publication ou retrait, pour les contenus soumis à relecture. */
  publish?: (id: string, published: boolean) => Promise<ActionResult>;
};

const tones = { urgent: 'tag tag-urgent', soft: 'tag tag-soft', muted: 'tag border border-line text-ink-soft' };
const NETWORK_ERROR = 'La connexion a échoué. Vérifiez votre réseau et réessayez.';

export default function CollectionManager({ title, intro, labels, fields, rows, save, remove, publish }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const [cover, setCover] = useState<string | null | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const formHeading = useRef<HTMLHeadingElement>(null);

  const open = (target: Row | 'new' | null) => {
    setEditing(target);
    setCover(undefined);
    setError('');
  };

  useEffect(() => {
    if (editing) formHeading.current?.focus();
  }, [editing]);

  const apply = async (action: Promise<ActionResult>, message: string): Promise<string | null> => {
    const result = await action.catch((): ActionResult => ({ ok: false, error: NETWORK_ERROR }));
    if (!result.ok) return result.error;
    toast(message);
    router.refresh();
    return null;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values: Record<string, unknown> = {};
    fields.forEach(({ name, type }) => {
      values[name] = type === 'image' ? cover : type === 'checkbox' ? data.has(name) : String(data.get(name) ?? '');
    });

    setSaving(true);
    const failure = await apply(save(editing === 'new' ? null : (editing as Row).id, values), labels.saved);
    setSaving(false);
    if (failure) setError(failure);
    else open(null);
  };

  const row = editing === 'new' ? null : editing;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">{title}</h1>
        {!editing && (
          <button type="button" onClick={() => open('new')} className="btn btn-primary btn-sm">
            {labels.add}
          </button>
        )}
      </div>
      {intro && <p className="mt-2 max-w-2xl text-ink-soft">{intro}</p>}

      {editing && (
        <form
          key={row?.id ?? 'new'}
          onSubmit={handleSubmit}
          className="mt-6 border-t-4 border-brand bg-white p-5 shadow-[0_0_0_1px_var(--line)] sm:p-8"
        >
          <h2 ref={formHeading} tabIndex={-1} className="mb-6 text-2xl focus:outline-none">
            {row ? labels.edit : labels.add}
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            {fields.map((field) => {
              const id = `champ-${field.name}`;
              const value = row?.values[field.name];
              const hint = field.hint ? `${id}-aide` : undefined;

              if (field.type === 'image') {
                return (
                  <div key={field.name} className="md:col-span-2">
                    <ImageField label={field.label} current={row?.cover ?? null} value={cover} onChange={setCover} />
                  </div>
                );
              }
              if (field.type === 'checkbox') {
                return (
                  <label key={field.name} className="flex min-h-[2.75rem] items-center gap-3 font-semibold md:col-span-2">
                    <input type="checkbox" name={field.name} defaultChecked={value === true} className="h-5 w-5 accent-brand" />
                    {field.label}
                  </label>
                );
              }

              const shared = {
                id,
                name: field.name,
                required: field.required,
                maxLength: field.maxLength,
                defaultValue: typeof value === 'string' ? value : '',
                'aria-describedby': hint,
                className: 'field',
              };
              return (
                <div key={field.name} className={field.wide ? 'md:col-span-2' : undefined}>
                  <label htmlFor={id} className="label">
                    {field.label}
                    {!field.required && <span className="font-normal text-ink-soft"> (facultatif)</span>}
                  </label>
                  {field.type === 'textarea' ? <textarea rows={6} {...shared} /> : <input type={field.type} {...shared} />}
                  {field.hint && (
                    <p id={hint} className="field-hint">
                      {field.hint}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {error && (
            <p role="alert" className="mt-6 border-l-4 border-danger pl-3 font-semibold text-danger">
              {error}
            </p>
          )}
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
              {saving ? 'Enregistrement en cours' : 'Enregistrer'}
            </button>
            <button type="button" onClick={() => open(null)} disabled={saving} className="btn btn-outline btn-sm">
              Annuler
            </button>
          </div>
        </form>
      )}

      {rows.length === 0 ? (
        <p className="mt-8 text-lg text-ink-soft">{labels.empty}</p>
      ) : (
        <ul className="mt-8 border-t border-line">
          {rows.map((item) => (
            <li key={item.id} className="flex flex-col gap-4 border-b border-line py-5 md:flex-row md:items-start">
              {item.cover && (
                <img src={item.cover} alt="" loading="lazy" className="h-20 w-28 shrink-0 rounded-lg border border-line object-cover" />
              )}
              <div className="min-w-0 flex-1">
                <h2 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xl">
                  <span className="break-words">{item.heading}</span>
                  {item.tag && <span className={`font-sans ${tones[item.tag.tone]}`}>{item.tag.label}</span>}
                </h2>
                <p className="mt-0.5 text-ink-soft">{item.meta}</p>
                {item.excerpt && <p className="mt-2 max-w-3xl whitespace-pre-line break-words">{item.excerpt}</p>}
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                {publish && (
                  <button
                    type="button"
                    onClick={async () => {
                      const failure = await apply(
                        publish(item.id, !item.published),
                        item.published ? 'Retiré du site.' : 'Publié sur le site.'
                      );
                      if (failure) toast(failure);
                    }}
                    className={`btn btn-sm ${item.published ? 'btn-outline' : 'btn-primary'}`}
                  >
                    {item.published ? 'Retirer du site' : 'Publier'}
                    <span className="sr-only"> : {item.heading}</span>
                  </button>
                )}
                <button type="button" onClick={() => open(item)} className="btn btn-outline btn-sm">
                  Modifier
                  <span className="sr-only"> : {item.heading}</span>
                </button>
                <ConfirmButton
                  label="Supprimer"
                  about={item.heading}
                  question={`Supprimer « ${item.heading} » ?`}
                  detail="La suppression est définitive."
                  confirm="Supprimer"
                  danger
                  onConfirm={async () => {
                    const failure = await apply(remove(item.id), labels.deleted);
                    if (failure) toast(failure);
                    else if (row?.id === item.id) open(null);
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
