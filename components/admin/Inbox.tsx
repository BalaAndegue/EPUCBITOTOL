'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { deleteMessage, markMessage, type ActionResult } from '@/app/actions/admin';
import ConfirmButton from '@/components/admin/ConfirmButton';

type Message = { id: string; name: string; email: string | null; message: string; read: boolean; date: string };

export default function Inbox({ messages }: { messages: Message[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  const apply = async (id: string, action: Promise<ActionResult>, message?: string) => {
    setBusy(id);
    const result = await action.catch((): ActionResult => ({ ok: false, error: 'La connexion a échoué. Réessayez.' }));
    if (!result.ok) toast(result.error);
    else if (message) toast(message);
    router.refresh();
    setBusy(null);
  };

  return (
    <>
      <h1 className="text-3xl">Messages reçus</h1>
      <p className="mt-2 max-w-2xl text-lg text-ink-soft">
        Ce que les visiteurs écrivent depuis la page Contact. Un message s’efface tout seul au bout d’un an.
      </p>

      {messages.length === 0 ? (
        <p className="mt-8 rounded-lg border border-line bg-white p-6 text-lg">Aucun message pour le moment.</p>
      ) : (
        <ul className="mt-7 space-y-3">
          {messages.map(({ id, name, email, message, read, date }) => (
            <li key={id} className={`rounded-lg border bg-white p-5 ${read ? 'border-line' : 'border-l-[6px] border-line border-l-gold'}`}>
              <h2 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xl">
                <span className="break-words">{name}</span>
                {!read && <span className="tag tag-soft font-sans">Nouveau</span>}
              </h2>
              <p className="text-ink-soft">
                {date}
                {email ? `, ${email}` : ', sans adresse email'}
              </p>
              <p className="mt-3 max-w-3xl whitespace-pre-line break-words">{message}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {email && (
                  <a
                    href={`mailto:${email}?subject=${encodeURIComponent('Votre message à l’ÉPUC Nkoabang')}`}
                    onClick={() => !read && void apply(id, markMessage(id, true))}
                    className="btn btn-primary btn-sm"
                  >
                    Répondre par email
                  </a>
                )}
                <button type="button" disabled={busy === id} onClick={() => apply(id, markMessage(id, !read))} className="btn btn-outline btn-sm">
                  {read ? 'Marquer comme nouveau' : 'Marquer comme lu'}
                </button>
                <ConfirmButton
                  label="Supprimer"
                  about={name}
                  question={`Supprimer le message de ${name} ?`}
                  detail="La suppression est définitive."
                  confirm="Supprimer"
                  danger
                  onConfirm={() => apply(id, deleteMessage(id), 'Message supprimé.')}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
