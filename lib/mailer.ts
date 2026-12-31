import 'server-only';
import nodemailer, { type Transporter } from 'nodemailer';
import { getSetting, type Settings } from '@/lib/settings';

export type MailAccount = Settings['mail'] & { from?: string };

/** Compte d'envoi : celui des réglages de l'administration, sinon celui des variables SMTP_*. */
export async function getMailAccount(): Promise<MailAccount | null> {
  const saved = await getSetting('mail').catch((error) => {
    console.error('Réglage des emails indisponible', error);
    return null;
  });
  if (saved) return saved;

  const { SMTP_USER: user, SMTP_PASS: pass, SMTP_HOST, SMTP_PORT, SMTP_FROM, CONTACT_TO } = process.env;
  if (!user || !pass) return null;
  return {
    host: SMTP_HOST || 'smtp.gmail.com',
    port: Number(SMTP_PORT) || 587,
    user,
    pass,
    to: CONTACT_TO?.trim() || user,
    from: SMTP_FROM?.trim() || undefined,
  };
}

export function createMailer({ host, port, user, pass }: MailAccount): Transporter {
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    pool: true,
    maxConnections: 3,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  } as nodemailer.TransportOptions);
}

export const mailFrom = ({ from, user }: MailAccount) => from ?? `"ÉPUC Nkoabang" <${user}>`;
