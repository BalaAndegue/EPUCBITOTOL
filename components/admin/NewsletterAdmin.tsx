'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { deleteSubscriber } from '@/app/actions/admin';
import ConfirmButton from '@/components/admin/ConfirmButton';

type Props = {
  today: string;
  verses: { ref: string; text: string }[];
  canSend: boolean;
  subscribers: { id: string; email: string; since: string }[];
};

const people = (count: number) => (count === 1 ? '1 adresse' : `${count} adresses`);

export default function NewsletterAdmin({ today, verses, canSend, subscribers }: Props) {
  const router = useRouter();
  const [report, setReport] = useState<{ ok: boolean; text: string } | null>(null);

  const send = async () => {
    let sent = 0;
    let failed = 0;
    let after: string | null = null;
    try {
      do {
        const response: Response = await fetch('/api/newsletter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ after }),
        });
        const data = await response.json();
        sent += data.sent ?? 0;
        failed += data.failed ?? 0;
        if (!response.ok) throw new Error(data.error);
        after = data.next;
        setReport({ ok: true, text: `Envoi en cours : ${sent} sur ${subscribers.length}.` });
      } while (after);
      setReport({
        ok: failed === 0,
        text: failed === 0 ? `Verset envoyé à ${people(sent)}.` : `Verset envoyé à ${people(sent)}. Échec pour ${people(failed)}.`,
      });
    } catch (error) {
      console.error(error);
      setReport({
        ok: false,
        text:
          sent > 0
            ? `L’envoi s’est interrompu après ${people(sent)}. Le relancer enverrait le verset une deuxième fois à ces personnes.`
            : 'Le verset n’est pas parti : le serveur d’emails ne répond pas ou refuse la connexion.',
      });
    }
  };

  return (
    <>
      <h1 className="text-3xl">Verset par email</h1>

      <section className="mt-6 border-t-4 border-brand bg-white p-5 shadow-[0_0_0_1px_var(--line)] sm:p-8">
        <h2 className="text-xl">Verset du {today}</h2>
        {verses.map((verse) => (
          <figure key={verse.ref} className="verse mt-5 max-w-2xl">
            <blockquote>{verse.text}</blockquote>
            <figcaption className="mt-1 font-semibold text-gold-ink">{verse.ref}</figcaption>
          </figure>
        ))}
        <div className="mt-7">
          <ConfirmButton
            label="Envoyer le verset"
            question={`Envoyer le verset à ${people(subscribers.length)} ?`}
            detail="L’email part tout de suite. Il contient le verset en français et en anglais, et un lien de désabonnement."
            confirm="Envoyer"
            disabled={!canSend || subscribers.length === 0}
            onConfirm={send}
          />
        </div>
        <p role="status" className={`mt-4 font-semibold ${report && !report.ok ? 'text-danger' : 'text-brand'}`}>
          {report?.text}
        </p>
        {!canSend && (
          <p className="mt-2 max-w-2xl text-ink-soft">
            L’envoi est désactivé tant qu’aucun compte email n’est renseigné (variables SMTP_USER et SMTP_PASS).
          </p>
        )}
      </section>

      <h2 className="mt-12 text-2xl">Adresses inscrites</h2>
      {subscribers.length === 0 ? (
        <p className="mt-3 text-lg text-ink-soft">Aucune inscription pour le moment.</p>
      ) : (
        <ul className="mt-4 border-t border-line">
          {subscribers.map(({ id, email, since }) => (
            <li key={id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3">
              <p className="min-w-0 break-words">
                <span className="font-semibold">{email}</span>
                <span className="block text-ink-soft">Depuis le {since}</span>
              </p>
              <ConfirmButton
                label="Retirer"
                about={email}
                question={`Retirer ${email} ?`}
                detail="Cette personne ne recevra plus le verset."
                confirm="Retirer"
                danger
                onConfirm={async () => {
                  const result = await deleteSubscriber(id).catch(() => null);
                  toast(result?.ok ? 'Adresse retirée.' : result?.error ?? 'La connexion a échoué. Réessayez.');
                  router.refresh();
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
