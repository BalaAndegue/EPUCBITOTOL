import { z } from 'zod';
import { MAX_COVER_BYTES, parseDataImage } from '@/lib/media';

export function isEmail(value: string): boolean {
  return value.length <= 254 && z.string().email().safeParse(value).success;
}

const required = (label: string, max: number) =>
  z.string().trim().min(1, `Le champ « ${label} » est obligatoire.`).max(max, `Le champ « ${label} » est trop long.`);

const optional = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, `Le champ « ${label} » est trop long.`)
    .optional()
    .transform((value) => value || null);

const link = (label: string) =>
  optional(label, 500).refine(
    (value) => value === null || /^https?:\/\/\S+$/i.test(value),
    `Le champ « ${label} » doit être un lien commençant par https://`
  );

/** Les dates sans heure sont enregistrées à minuit UTC, puis lues à l'heure de Yaoundé. */
const day = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'La date est obligatoire.')
  .transform((value) => new Date(`${value}T00:00:00.000Z`))
  .refine((date) => !Number.isNaN(date.getTime()), 'Cette date n’existe pas.');

/** undefined : image inchangée. null : image retirée. Texte : nouvelle image. */
const cover = z
  .string()
  .nullable()
  .optional()
  .refine((value) => {
    if (!value) return true;
    const image = parseDataImage(value);
    return image !== null && image.bytes <= MAX_COVER_BYTES;
  }, 'L’image doit être au format JPG, PNG ou WebP et peser moins de 2 Mo.');

export const eventInput = z.object({
  title: required('Titre', 160),
  title_en: optional('Titre en anglais', 160),
  description: required('Description', 4000),
  description_en: optional('Description en anglais', 4000),
  date: day,
  time: required('Heure', 40),
  location: optional('Lieu', 160),
  coverImage: cover,
});

export const announcementInput = z.object({
  title: required('Titre', 160),
  title_en: optional('Titre en anglais', 160),
  content: required('Texte', 6000),
  content_en: optional('Texte en anglais', 6000),
  isUrgent: z.boolean().default(false),
  coverImage: cover,
});

export const departmentInput = z.object({
  name: required('Nom', 120),
  description: optional('Description', 2000),
  leader: optional('Responsable', 120),
  coverImage: cover,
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
