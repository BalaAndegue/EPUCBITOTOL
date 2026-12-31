'use client';

import { useState } from 'react';
import { login } from '@/app/actions/auth';

export default function LoginForm({ target }: { target: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await login(new FormData(event.currentTarget));
      if (result.ok) {
        window.location.assign(target);
        return;
      }
      setError(result.error);
    } catch {
      setError('La connexion a échoué. Vérifiez votre réseau et réessayez.');
    }
    setBusy(false);
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      <div>
        <label htmlFor="identifiant" className="label">
          Identifiant
        </label>
        <input id="identifiant" name="username" type="text" autoComplete="username" autoCapitalize="none" required className="field" />
      </div>
      <div>
        <label htmlFor="mot-de-passe" className="label">
          Mot de passe
        </label>
        <input id="mot-de-passe" name="password" type="password" autoComplete="current-password" required className="field" />
      </div>
      {error && (
        <p role="alert" className="border-l-4 border-danger pl-3 font-semibold text-danger">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className="btn btn-primary w-full">
        {busy ? 'Connexion en cours' : 'Se connecter'}
      </button>
    </form>
  );
}
