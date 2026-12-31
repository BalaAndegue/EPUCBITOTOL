import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import ChurchLogo from '@/components/ChurchLogo';
import LoginForm from '@/components/admin/LoginForm';
import { isAdmin } from '@/lib/require-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Connexion à l’administration',
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: { searchParams: { redirect?: string | string[] } }) {
  const wanted = String(searchParams.redirect ?? '');
  const target = /^\/fr\/admin(\/[a-z]+)?$/.test(wanted) && wanted !== '/fr/admin/login' ? wanted : '/fr/admin';
  if (await isAdmin()) redirect(target);

  return (
    <main className="flex min-h-[100dvh] items-center bg-paper px-5 py-12">
      <div className="mx-auto w-full max-w-md border-t-4 border-brand bg-white p-6 shadow-[0_0_0_1px_var(--line)] sm:p-9">
        <ChurchLogo height={96} />
        <h1 className="mt-6 text-[1.75rem]">Administration de l’ÉPUC Nkoabang</h1>
        <LoginForm target={target} />
        <p className="mt-6">
          <Link href="/fr" className="link">
            Retour au site
          </Link>
        </p>
      </div>
    </main>
  );
}
