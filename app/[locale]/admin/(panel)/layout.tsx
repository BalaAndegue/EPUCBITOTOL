import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Toaster } from 'sonner';
import AdminNav from '@/components/admin/AdminNav';
import { getPendingWork } from '@/lib/admin-content';
import { isAdmin } from '@/lib/require-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { template: '%s | Administration ÉPUC', default: 'Administration ÉPUC' },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect('/fr/admin/login');

  return (
    <div className="min-h-[100dvh] lg:flex">
      <AdminNav pending={await getPendingWork()} />
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: { background: 'var(--ink)', color: 'var(--white)', border: 0, fontSize: '1rem', fontFamily: 'var(--font-body)' },
        }}
      />
    </div>
  );
}
