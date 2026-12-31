'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { changePassword } from '@/app/actions/auth';

export default function PasswordSettings({ username }: { username: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError('');
    const data = new FormData(form);
    data.set('current_username', username);
    const result = await changePassword(data).catch(() => null);
    setBusy(false);
    if (!result?.ok) {
      setError(result?.error ?? 'La connexion a échoué. Vérifiez votre réseau et réessayez.');
      return;
    }
    (form.elements.namedItem('current') as HTMLInputElement).value = '';
    (form.elements.namedItem('password') as HTMLInputElement).value = '';
    (form.elements.namedItem('repeat') as HTMLInputElement).value = '';
    toast('Identifiants changés. Les autres appareils devront se reconnecter.');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="compte-identifiant" className="label">
          Identifiant
        </label>
        <input id="compte-identifiant" name="username" type="text" required defaultValue={username} autoCapitalize="none" autoComplete="username" className="field" />
      </div>
      <div>
        <label htmlFor="compte-actuel" className="label">
          Mot de passe actuel
        </label>
        <input id="compte-actuel" name="current" type="password" required autoComplete="current-password" className="field" />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="compte-nouveau" className="label">
            Nouveau mot de passe
          </label>
          <input id="compte-nouveau" name="password" type="password" required minLength={10} autoComplete="new-password" aria-describedby="compte-aide" className="field" />
        </div>
        <div>
          <label htmlFor="compte-repete" className="label">
            Le même, encore une fois
          </label>
          <input id="compte-repete" name="repeat" type="password" required minLength={10} autoComplete="new-password" className="field" />
        </div>
      </div>
      <p id="compte-aide" className="field-hint">
        Au moins 10 caractères. Quatre mots sans rapport entre eux font un bon mot de passe, facile à retenir.
      </p>
      {error && (
        <p role="alert" className="border-l-4 border-danger pl-3 font-semibold text-danger">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className="btn btn-primary">
        {busy ? 'Enregistrement' : 'Changer les identifiants'}
      </button>
    </form>
  );
}
