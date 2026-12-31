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
  onConfirm: () => Promise<void>;
};

export default function ConfirmButton({ label, about, question, detail, confirm, danger, disabled, onConfirm }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [busy, setBusy] = useState(false);

  const proceed = async () => {
    setBusy(true);
    try {
      await onConfirm();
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
      <dialog ref={dialog} aria-labelledby={titleId} className="w-[min(28rem,calc(100vw-2rem))] rounded-lg p-6 text-ink">
        <h2 id={titleId} className="text-xl">
          {question}
        </h2>
        <p className="mt-2 text-ink-soft">{detail}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => dialog.current?.close()} disabled={busy} className="btn btn-outline btn-sm">
            Annuler
          </button>
          <button type="button" onClick={proceed} disabled={busy} className={`btn btn-sm ${danger ? 'btn-danger' : 'btn-primary'}`}>
            {confirm}
          </button>
        </div>
      </dialog>
    </>
  );
}
