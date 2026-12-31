import 'server-only';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { cleanRichText, MAX_RICH_TEXT, richTextToPlain } from '@/lib/rich-text';

export function isEmail(value: string): boolean {
  return value.length <= 254 && z.string().email().safeParse(value).success;
}

const required = (label: string, max: number) =>
  z.string().trim().min(1, `Le champ « ${label} » est obligatoire.`).max(max, `Le champ « ${label} » est trop long.`);

const optional = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, `Le champ « ${label} » est trop long.`)
    .optional()
    .transform((value) => value || null);

const link = (label: string) =>
  optional(label, 500).refine(
    (value) => value === null || /^https?:\/\/\S+$/i.test(value),
    `Le champ « ${label} » doit être un lien commençant par https://`
  );

/** Les dates sans heure sont enregistrées à minuit UTC, puis lues à l'heure de Yaoundé. */
const day = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'La date est obligatoire.')
  .transform((value) => new Date(`${value}T00:00:00.000Z`))
  .refine((date) => !Number.isNaN(date.getTime()), 'Cette date n’existe pas.');

const optionalDay = z.union([z.literal('').transform(() => null), day]);

const richText = (label: string) =>
  z.unknown().transform((value, context) => {
    const text = cleanRichText(value);
    if (richTextToPlain(text).length > MAX_RICH_TEXT) {
      context.addIssue({ code: 'custom', message: `Le champ « ${label} » est trop long.` });
      return z.NEVER;
    }
    return text ?? Prisma.DbNull;
  });

/** Fichiers joints à un contenu, dans l'ordre d'affichage. */
export const filesInput = z
  .array(
    z.object({
      id: z.string().regex(/^[0-9a-f]{24}$/),
      caption: optional('Légende', 300),
      lang: z.enum(['fr', 'en']).nullable().default(null),
    })
  )
  .max(200, 'Un contenu ne peut pas dépasser 200 fichiers. Répartissez-les en plusieurs activités.');

export const albumInput = z.object({
  title: required('Titre', 160),
  title_en: optional('Titre en anglais', 160),
  date: optionalDay,
  description: optional('Quelques mots', 4000),
  description_en: optional('Quelques mots en anglais', 4000),
});

export const lessonInput = z.object({
  title: required('Titre', 200),
  title_en: optional('Titre en anglais', 200),
  date: day,
  verse: optional('Verset clé', 200),
  verse_en: optional('Verset clé en anglais', 200),
  summary: optional('En une phrase', 400),
  summary_en: optional('En une phrase, en anglais', 400),
  body: richText('Texte de la leçon'),
  body_en: richText('Texte en anglais'),
});

export const eventInput = z.object({
  title: required('Titre', 160),
  title_en: optional('Titre en anglais', 160),
  description: required('Description', 4000),
  description_en: optional('Description en anglais', 4000),
  date: day,
  time: required('Heure', 40),
  location: optional('Lieu', 160),
});

export const announcementInput = z.object({
  title: required('Titre', 160),
  title_en: optional('Titre en anglais', 160),
  content: required('Texte', 6000),
  content_en: optional('Texte en anglais', 6000),
  isUrgent: z.boolean().default(false),
});

export const departmentInput = z.object({
  name: required('Nom', 120),
  name_en: optional('Nom en anglais', 120),
  leader: optional('Responsable', 120),
  description: optional('Description', 2000),
  description_en: optional('Description en anglais', 2000),
});

export const sermonInput = z.object({
  title: required('Titre', 200),
  title_en: optional('Titre en anglais', 200),
  preacher: required('Prédicateur', 120),
  date: day,
  verses: optional('Versets', 200),
  verses_en: optional('Versets en anglais', 200),
  description: optional('Résumé', 6000),
  description_en: optional('Résumé en anglais', 6000),
  videoUrl: link('Lien vidéo'),
  audioUrl: link('Lien audio'),
});

export const testimonialInput = z.object({
  name: required('Nom', 80),
  role: optional('Précision', 120),
  content: required('Témoignage', 2000),
  content_en: optional('Témoignage en anglais', 2000),
});

export const mailInput = z.object({
  host: z.string().trim().regex(/^[a-z0-9.-]+\.[a-z]{2,}$|^(localhost|127\.0\.0\.1)$/i, 'Le serveur d’envoi n’est pas valide. Par exemple : smtp.gmail.com'),
  port: z.coerce.number().int().min(1, 'Le port n’est pas valide.').max(65535, 'Le port n’est pas valide.'),
  user: z.string().trim().refine(isEmail, 'L’adresse d’envoi n’est pas une adresse email.'),
  pass: z.string().min(1, 'Le mot de passe d’application est obligatoire.').max(200, 'Ce mot de passe est trop long.'),
  to: z.string().trim().refine(isEmail, 'L’adresse qui reçoit les messages n’est pas une adresse email.'),
});
