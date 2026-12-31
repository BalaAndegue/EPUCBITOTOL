'use client';

import { useId, useRef, useState } from 'react';

type Props = {
  label: string;
  /** Complément lu par les lecteurs d'écran, par exemple le titre de l'élément. */
  about?: string;
  question: string;
  detail: string;
  confirm: string;
  danger?: boolean;
  disabled?: boolean;
  /** Case à cocher proposée dans la question, cochée au départ. */
  option?: string;
  onConfirm: (option: boolean) => Promise<void>;
};

export default function ConfirmButton({ label, about, question, detail, confirm, danger, disabled, option, onConfirm }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [busy, setBusy] = useState(false);
  const [checked, setChecked] = useState(true);

  const proceed = async () => {
    setBusy(true);
    try {
      await onConfirm(checked);
    } finally {
      setBusy(false);
      dialog.current?.close();
    }
  };

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => dialog.current?.showModal()}
        className={`btn btn-sm ${danger ? 'btn-danger' : 'btn-primary'}`}
      >
        {label}
        {about && <span className="sr-only"> : {about}</span>}
      </button>
      <dialog ref={dialog} aria-labelledby={titleId} className="w-[min(30rem,calc(100vw-2rem))] rounded-lg bg-white p-6 text-left text-ink">
        <h2 id={titleId} className="break-words text-xl">
          {question}
        </h2>
        <p className="mt-2 text-ink-soft">{detail}</p>
        {option && (
          <label className="mt-4 flex items-start gap-3">
            <input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-brand" />
            {option}
          </label>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => dialog.current?.close()} disabled={busy} className="btn btn-outline btn-sm">
            Annuler
          </button>
          <button type="button" onClick={proceed} disabled={busy} className={`btn btn-sm ${danger ? 'btn-danger' : 'btn-primary'}`}>
            {busy ? 'Un instant' : confirm}
          </button>
        </div>
      </dialog>
    </>
  );
}
