import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';

type Props = { namespaces: string[]; children: React.ReactNode };

/** N'envoie au navigateur que les textes dont les composants interactifs ont besoin. */
export default async function ClientMessages({ namespaces, children }: Props) {
  const all = (await getMessages()) as Record<string, any>;
  const messages = Object.fromEntries(namespaces.map((name) => [name, all[name]]));
  return <NextIntlClientProvider messages={messages}>{children}</NextIntlClientProvider>;
}
