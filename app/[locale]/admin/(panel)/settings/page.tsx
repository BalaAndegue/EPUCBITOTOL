import MailSettings from '@/components/admin/MailSettings';
import PasswordSettings from '@/components/admin/PasswordSettings';
import SiteStatus from '@/components/admin/SiteStatus';
import { getSettingsSummary } from '@/lib/admin-content';

export const metadata = { title: 'Réglages' };

const panel = 'rounded-lg border border-line bg-white p-5 sm:p-8';

export default async function SettingsPage() {
  const { mail, mailFromSettings, username } = await getSettingsSummary();

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl">Réglages</h1>

      <section id="emails" className={`mt-7 ${panel}`}>
        <h2 className="text-2xl">Emails du site</h2>
        <p className="mb-6 mt-2 text-ink-soft">
          Ils servent à vous prévenir quand un visiteur écrit, et à envoyer le verset aux inscrits. Sans eux, les messages restent
          lisibles dans « Messages reçus ».
        </p>
        <MailSettings key={mail?.user ?? 'aucun'} account={mail} fromSettings={mailFromSettings} />
      </section>

      <section id="identifiants" className={`mt-6 ${panel}`}>
        <h2 className="mb-6 text-2xl">Identifiant et mot de passe</h2>
        <PasswordSettings username={username} />
      </section>

      <section id="etat" className="mt-10">
        <h2 className="text-2xl">État du site</h2>
        <SiteStatus />
      </section>
    </div>
  );
}
