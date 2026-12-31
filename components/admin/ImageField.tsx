/* eslint-disable @next/next/no-img-element */
'use client';

import { useId, useState } from 'react';
import { MAX_COVER_BYTES, parseDataImage } from '@/lib/media';

/** Réduit la photo dans le navigateur : 1600 px au plus, en JPEG. */
async function reduceImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    for (const [side, quality] of [
      [1600, 0.82],
      [1280, 0.72],
      [960, 0.62],
    ]) {
      const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      const context = canvas.getContext('2d');
      if (!context) break;
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL('image/jpeg', quality);
      if ((parseDataImage(data)?.bytes ?? Infinity) <= MAX_COVER_BYTES) return data;
    }
  } finally {
    bitmap.close();
  }
  throw new Error('Image trop lourde');
}

type Props = {
  label: string;
  /** Image déjà enregistrée. */
  current: string | null;
  /** undefined : inchangée, null : retirée, texte : nouvelle image. */
  value: string | null | undefined;
  onChange: (value: string | null | undefined) => void;
};

export default function ImageField({ label, current, value, onChange }: Props) {
  const id = useId();
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle');
  const shown = value === undefined ? current : value;

  const pick = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setState('busy');
    try {
      onChange(await reduceImage(file));
      setState('idle');
    } catch (error) {
      console.error(error);
      setState('error');
    }
  };

  return (
    <div>
      <p className="label">{label}</p>
      {shown && <img src={shown} alt="Image choisie" className="mb-3 max-h-56 rounded-lg border border-line" />}
      <div className="flex flex-wrap gap-3">
        <label
          htmlFor={id}
          className="btn btn-outline btn-sm cursor-pointer focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-[3px] focus-within:outline-brand"
        >
          {state === 'busy' ? 'Préparation de l’image' : shown ? 'Changer l’image' : 'Choisir une image'}
          <input id={id} type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} className="sr-only" />
        </label>
        {shown && (
          <button type="button" onClick={() => onChange(current ? null : undefined)} className="btn btn-danger btn-sm">
            Retirer l’image
          </button>
        )}
      </div>
      <p role="status" className="field-hint">
        {state === 'error'
          ? 'Cette image n’a pas pu être lue. Essayez avec un fichier JPG ou PNG.'
          : 'JPG, PNG ou WebP. La photo est réduite automatiquement.'}
      </p>
    </div>
  );
}
