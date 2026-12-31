'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { forgetMailAccount, saveMailAccount } from '@/app/actions/settings';
import ConfirmButton from '@/components/admin/ConfirmButton';

type Account = { host: string; port: number; user: string; to: string };
type Props = { account: Account | null; fromSettings: boolean };

const GMAIL = 'smtp.gmail.com';
const steps = 'list-decimal space-y-2 pl-6 marker:font-semibold marker:text-brand';

export default function MailSettings({ account, fromSettings }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState(account === null);
  const [provider, setProvider] = useState<'gmail' | 'other'>(account && account.host !== GMAIL ? 'other' : 'gmail');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    const values = provider === 'gmail' ? { ...data, host: GMAIL, port: 587 } : data;
    const result = await saveMailAccount(values).catch(() => null);
    setBusy(false);
    if (!result?.ok) {
      setError(result?.error ?? 'La connexion a échoué. Vérifiez votre réseau et réessayez.');
      return;
    }
    toast('L’essai est parti et le compte est enregistré.');
    setEditing(false);
    router.refresh();
  };

  if (account && !editing) {
    return (
      <>
        <p>
          Le site envoie ses emails avec <strong className="break-words">{account.user}</strong>.
        </p>
        <p className="mt-1">
          Les messages des visiteurs arrivent à <strong className="break-words">{account.to}</strong>.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={() => setEditing(true)} className="btn btn-outline btn-sm">
            Changer de compte
          </button>
          {fromSettings && (
            <ConfirmButton
              label="Retirer ce compte"
              question="Retirer le compte email ?"
              detail="Le site n’enverra plus d’emails. Les messages des visiteurs resteront dans « Messages reçus »."
              confirm="Retirer"
              danger
              onConfirm={async () => {
                const result = await forgetMailAccount().catch(() => null);
                toast(result?.ok ? 'Compte retiré.' : result?.error ?? 'La connexion a échoué. Réessayez.');
                router.refresh();
              }}
            />
          )}
        </div>
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <fieldset>
        <legend className="label">Votre adresse est chez</legend>
        <div className="flex flex-wrap gap-x-8">
          {(['gmail', 'other'] as const).map((value) => (
            <label key={value} className="flex min-h-[2.75rem] items-center gap-3">
              <input type="radio" name="provider" checked={provider === value} onChange={() => setProvider(value)} className="h-5 w-5 accent-brand" />
              {value === 'gmail' ? 'Gmail' : 'Un autre fournisseur'}
            </label>
          ))}
        </div>
      </fieldset>

      {provider === 'gmail' ? (
        <div className="border-l-4 border-gold bg-paper p-5">
          <p className="font-semibold">Gmail demande un mot de passe fait pour le site :</p>
          <ol className={`mt-3 ${steps}`}>
            <li>
              Sur le compte Google de l’église, activez la{' '}
              <a href="https://myaccount.google.com/signinoptions/twosv" target="_blank" rel="noopener noreferrer" className="link">
                validation en deux étapes
              </a>
              .
            </li>
            <li>
              Ouvrez{' '}
              <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener noreferrer" className="link">
                Mots de passe des applications
              </a>
              , écrivez « Site ÉPUC » et validez.
            </li>
            <li>Google affiche 16 lettres : recopiez-les ci-dessous. Votre mot de passe habituel ne change pas.</li>
          </ol>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-[1fr_8rem]">
          <div>
            <label htmlFor="smtp-serveur" className="label">
              Serveur d’envoi (SMTP)
            </label>
            <input id="smtp-serveur" name="host" type="text" required defaultValue={account && account.host !== GMAIL ? account.host : ''} autoCapitalize="none" className="field" />
          </div>
          <div>
            <label htmlFor="smtp-port" className="label">
              Port
            </label>
            <input id="smtp-port" name="port" type="number" min={1} max={65535} required defaultValue={account?.port ?? 587} className="field" />
          </div>
        </div>
      )}

      <div>
        <label htmlFor="smtp-adresse" className="label">
          {provider === 'gmail' ? 'Adresse Gmail' : 'Adresse qui envoie'}
        </label>
        <input id="smtp-adresse" name="user" type="email" required defaultValue={account?.user} autoComplete="off" className="field" />
      </div>
      <div>
        <label htmlFor="smtp-secret" className="label">
          {provider === 'gmail' ? 'Mot de passe d’application' : 'Mot de passe'}
        </label>
        <input
          id="smtp-secret"
          name="pass"
          type={visible ? 'text' : 'password'}
          required={!fromSettings}
          autoComplete="off"
          aria-describedby="smtp-secret-aide"
          className="field"
        />
        <label className="mt-2 flex items-center gap-2">
          <input type="checkbox" checked={visible} onChange={(event) => setVisible(event.target.checked)} className="h-4 w-4 accent-brand" />
          Afficher
        </label>
        <p id="smtp-secret-aide" className="field-hint">
          {fromSettings ? 'Laissez vide pour garder celui déjà enregistré. ' : ''}Il est chiffré avant d’être enregistré.
        </p>
      </div>
      <div>
        <label htmlFor="smtp-reception" className="label">
          Qui reçoit les messages des visiteurs ? <span className="font-normal text-ink-soft">(facultatif)</span>
        </label>
        <input id="smtp-reception" name="to" type="email" defaultValue={account?.to} aria-describedby="smtp-reception-aide" className="field" />
        <p id="smtp-reception-aide" className="field-hint">
          Laissez vide pour les recevoir à la même adresse.
        </p>
      </div>

      {error && (
        <p role="alert" className="border-l-4 border-danger pl-3 font-semibold text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className="btn btn-primary">
          {busy ? 'Envoi de l’essai' : 'Enregistrer et envoyer un essai'}
        </button>
        {account && (
          <button type="button" onClick={() => setEditing(false)} className="btn btn-outline">
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}
