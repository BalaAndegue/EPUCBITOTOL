import 'server-only';
import nodemailer, { type Transporter } from 'nodemailer';

export function isMailConfigured(): boolean {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

/** Sans SMTP_HOST, on suppose un compte Gmail. Renvoie null si l'envoi n'est pas configuré. */
export function createMailer(): Transporter | null {
  if (!isMailConfigured()) return null;
  const port = Number(process.env.SMTP_PORT) || 587;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: process.env.SMTP_SECURE === 'true' || port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    pool: true,
    maxConnections: 3,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  } as nodemailer.TransportOptions);
}

export function mailFrom(): string {
  return process.env.SMTP_FROM?.trim() || `"ÉPUC Nkoabang" <${process.env.SMTP_USER}>`;
}

export function contactRecipient(): string {
  return process.env.CONTACT_TO?.trim() || process.env.SMTP_USER || '';
}
