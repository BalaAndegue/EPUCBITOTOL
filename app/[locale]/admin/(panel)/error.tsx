'use client';

import { useEffect } from 'react';

export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <>
      <h1 className="text-3xl">La base de données ne répond pas</h1>
      <p className="mt-3 max-w-xl text-lg text-ink-soft">
        Vérifiez la variable DATABASE_URL et que les tables ont été créées, puis réessayez.
      </p>
      <button type="button" onClick={reset} className="btn btn-primary mt-6">
        Réessayer
      </button>
    </>
  );
}
