import 'server-only';
import { escapeHtml } from '@/lib/escape-html';
import { church } from '@/lib/site-config';

type Email = { subject: string; text: string; html: string };

const frame = (content: string, footer: string) => `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;background:#f5f0e7;font-family:Arial,Helvetica,sans-serif;color:#17111d;font-size:16px;line-height:1.6">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">
<div style="background:#fffdf8;border-top:6px solid #4b1d7a;border-bottom:2px solid #c8973f;padding:28px 24px">
<p style="margin:0 0 20px;font-weight:bold;color:#4b1d7a">ÉPUC Nkoabang</p>
${content}
</div>
<div style="padding:16px 24px;font-size:14px;color:#554b5c">${footer}</div>
</div>
</body>
</html>`;

const verseBlock = (verse: { ref: string; text: string }) =>
  `<p style="margin:0 0 8px;font-family:Georgia,serif;font-size:20px;line-height:1.5">${escapeHtml(verse.text)}</p>
<p style="margin:0 0 24px;font-weight:bold;color:#7d5a12">${escapeHtml(verse.ref)}</p>`;

export function contactEmail({ name, email, message }: { name: string; email: string; message: string }): Email {
  const reply = email || 'non renseigné';
  return {
    subject: `Message de ${name.replace(/[\r\n]+/g, ' ')} (site ÉPUC Nkoabang)`,
    text: `Nom : ${name}\nEmail : ${reply}\n\n${message}`,
    html: frame(
      `<p style="margin:0"><strong>Nom :</strong> ${escapeHtml(name)}</p>
<p style="margin:0 0 16px"><strong>Email :</strong> ${escapeHtml(reply)}</p>
<p style="margin:0;white-space:pre-wrap">${escapeHtml(message)}</p>`,
      'Message envoyé depuis le formulaire de contact du site.'
    ),
  };
}

export function testEmail(): Email {
  return {
    subject: 'Les emails du site ÉPUC Nkoabang fonctionnent',
    text: 'Cet essai confirme que le site peut envoyer des emails. Les messages des visiteurs arriveront à cette adresse.',
    html: frame(
      '<p style="margin:0">Cet essai confirme que le site peut envoyer des emails. Les messages des visiteurs arriveront à cette adresse.</p>',
      'Email envoyé depuis les réglages du site.'
    ),
  };
}

export function verseEmail({
  fr,
  en,
  date,
  siteUrl,
  unsubscribeUrl,
}: {
  fr: { ref: string; text: string };
  en: { ref: string; text: string };
  date: string;
  siteUrl: string;
  unsubscribeUrl: string;
}): Email {
  const phone = church.phones[0].display;
  return {
    subject: `Verset du ${date} : ${fr.ref}`,
    text: `${fr.text}\n${fr.ref}\n\n${en.text}\n${en.ref}\n\nLire la Bible : ${siteUrl}/fr/bibles\nRead the Bible: ${siteUrl}/en/bibles\n\nÉPUC Nkoabang, Entrée École, Bittotol, Yaoundé. ${phone}\nSe désabonner / Unsubscribe : ${unsubscribeUrl}`,
    html: frame(
      `<p style="margin:0 0 16px">${escapeHtml(date)}</p>
${verseBlock(fr)}
${verseBlock(en)}
<p style="margin:0"><a href="${siteUrl}/fr/bibles" style="color:#4b1d7a;font-weight:bold">Lire la Bible en ligne</a><br>
<a href="${siteUrl}/en/bibles" style="color:#4b1d7a;font-weight:bold">Read the Bible online</a></p>`,
      `ÉPUC Nkoabang, Entrée École, Bittotol, Yaoundé. ${phone}<br>
<a href="${escapeHtml(unsubscribeUrl)}" style="color:#4b1d7a">Se désabonner / Unsubscribe</a>`
    ),
  };
}
