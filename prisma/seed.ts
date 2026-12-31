import { PrismaClient } from '@prisma/client';

/**
 * Contenus d'exemple pour essayer le site : npm run seed
 * Ne touche ni la base du site en ligne, ni une base qui contient déjà quelque chose.
 */
const prisma = new PrismaClient();

/** Minuit UTC, dans un certain nombre de jours. */
function inDays(days: number): Date {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

async function main() {
  const branch = process.env.NEON_BRANCH;
  if (!branch || branch === 'production') {
    throw new Error('Refusé : les exemples ne vont que dans une branche de travail. Créez-la avec : neon checkout dev --create');
  }

  const counts = await Promise.all([
    prisma.announcement.count(),
    prisma.event.count(),
    prisma.sermon.count(),
    prisma.department.count(),
    prisma.testimonial.count(),
  ]);
  if (counts.some((count) => count > 0)) {
    console.log('La base contient déjà des données : rien n’a été modifié.');
    return;
  }

  await prisma.announcement.createMany({
    data: [
      {
        title: 'Exemple d’annonce',
        title_en: 'Sample notice',
        content: 'Texte d’essai.\n\nUne ligne vide crée un nouveau paragraphe.',
        content_en: 'Sample text.\n\nA blank line starts a new paragraph.',
      },
      {
        title: 'Exemple d’annonce urgente',
        title_en: 'Sample urgent notice',
        content: 'Texte d’essai.',
        content_en: 'Sample text.',
        isUrgent: true,
      },
    ],
  });

  await prisma.event.createMany({
    data: [
      {
        title: 'Exemple d’événement',
        title_en: 'Sample event',
        description: 'Texte d’essai.',
        description_en: 'Sample text.',
        date: inDays(7),
        time: '9h30',
        location: 'Temple de Nkoabang',
      },
      {
        title: 'Exemple de veillée',
        title_en: 'Sample night vigil',
        description: 'Texte d’essai.',
        description_en: 'Sample text.',
        date: inDays(21),
        time: '22:00 – 05:00',
        location: 'Temple de Nkoabang',
      },
    ],
  });

  await prisma.sermon.create({
    data: {
      title: 'Exemple de prédication',
      title_en: 'Sample sermon',
      preacher: 'Nom du prédicateur',
      date: inDays(-7),
      verses: 'Actes 2:38',
      verses_en: 'Acts 2:38',
      description: 'Texte d’essai.',
      description_en: 'Sample text.',
    },
  });

  await prisma.department.create({ data: { name: 'Exemple de département', description: 'Texte d’essai.' } });

  await prisma.testimonial.createMany({
    data: [
      { name: 'Exemple publié', content: 'Texte d’essai.', content_en: 'Sample text.', isApproved: true },
      { name: 'Exemple à relire', content: 'Ce texte attend votre accord dans l’administration.', isApproved: false },
    ],
  });

  console.log('Contenus d’exemple ajoutés.');
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
