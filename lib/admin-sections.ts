import type { FileKind } from '@/lib/files';

/** Rubriques de l'administration qui partagent la même liste et le même formulaire. */
export const sectionSlugs = ['activities', 'announcements', 'events', 'lessons', 'messages', 'departments', 'testimonials'] as const;
export type SectionSlug = (typeof sectionSlugs)[number];

export const isSection = (slug: string): slug is SectionSlug => (sectionSlugs as readonly string[]).includes(slug);

export type FilesFieldConfig = {
  name: 'files';
  type: 'files';
  label: string;
  hint: string;
  kinds: FileKind[];
  max?: number;
  /** Demande si chaque document est en français ou en anglais. */
  byLanguage?: boolean;
  /** Contenu principal de la rubrique : pas de mention « facultatif ». */
  main?: boolean;
};

export type InputField = {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'date' | 'url' | 'checkbox' | 'richtext';
  required?: boolean;
  hint?: string;
  maxLength?: number;
  /** Partage la ligne avec le champ voisin sur un grand écran. */
  half?: boolean;
};

export type Field = InputField | FilesFieldConfig;

export type Section = {
  title: string;
  intro: string;
  add: string;
  edit: string;
  empty: string;
  fields: Field[];
  english: InputField[];
  /** Le contenu peut rester en brouillon. */
  draft: boolean;
  /** Propose de repartir d'un contenu existant. */
  copy?: boolean;
};

const everything: FileKind[] = ['image', 'video', 'audio', 'document'];

export const sections: Record<SectionSlug, Section> = {
  activities: {
    title: 'Activités en images',
    intro: 'Baptêmes, cultes, sorties : chaque activité a sa page sur le site, avec ses photos et ses vidéos.',
    add: 'Ajouter une activité',
    edit: 'Modifier l’activité',
    empty: 'Aucune activité pour le moment. Ajoutez la première : un nom et des photos suffisent.',
    draft: true,
    fields: [
      { name: 'title', label: 'Nom de l’activité', type: 'text', required: true, maxLength: 160, hint: 'Par exemple : Baptême, Sortie des jeunes.' },
      {
        name: 'files',
        type: 'files',
        label: 'Photos et vidéos',
        hint: 'Vous pouvez en choisir plusieurs à la fois. La première sert de couverture.',
        kinds: ['image', 'video'],
        main: true,
      },
      { name: 'date', label: 'Date de l’activité', type: 'date', half: true, hint: 'Laissez vide si vous ne la connaissez plus.' },
      { name: 'description', label: 'Quelques mots', type: 'textarea', maxLength: 4000 },
    ],
    english: [
      { name: 'title_en', label: 'Nom en anglais', type: 'text', maxLength: 160 },
      { name: 'description_en', label: 'Quelques mots en anglais', type: 'textarea', maxLength: 4000 },
    ],
  },
  announcements: {
    title: 'Annonces',
    intro: 'Les nouvelles et les rappels de l’assemblée. La plus récente s’affiche en premier.',
    add: 'Ajouter une annonce',
    edit: 'Modifier l’annonce',
    empty: 'Aucune annonce pour le moment.',
    draft: true,
    fields: [
      { name: 'title', label: 'Titre', type: 'text', required: true, maxLength: 160 },
      { name: 'content', label: 'Texte', type: 'textarea', required: true, maxLength: 6000 },
      {
        name: 'files',
        type: 'files',
        label: 'Affiche, photos ou documents',
        hint: 'Une affiche, un programme en PDF, une courte vidéo.',
        kinds: everything,
      },
      { name: 'isUrgent', label: 'Annonce urgente', type: 'checkbox', hint: 'Elle porte l’étiquette « Urgent » sur le site.' },
    ],
    english: [
      { name: 'title_en', label: 'Titre en anglais', type: 'text', maxLength: 160 },
      { name: 'content_en', label: 'Texte en anglais', type: 'textarea', maxLength: 6000 },
    ],
  },
  events: {
    title: 'Événements',
    intro: 'Les rendez-vous à venir. Un événement quitte le site le lendemain de sa date et reste ici, où vous pouvez le reprendre.',
    add: 'Ajouter un événement',
    edit: 'Modifier l’événement',
    empty: 'Aucun événement pour le moment.',
    draft: true,
    copy: true,
    fields: [
      { name: 'title', label: 'Titre', type: 'text', required: true, maxLength: 160 },
      { name: 'date', label: 'Date', type: 'date', required: true, half: true },
      { name: 'time', label: 'Heure', type: 'text', required: true, maxLength: 40, half: true, hint: 'Par exemple 9h30, ou 22h00 – 1h00 pour une veillée.' },
      { name: 'location', label: 'Lieu', type: 'text', maxLength: 160 },
      { name: 'description', label: 'Description', type: 'textarea', required: true, maxLength: 4000 },
      { name: 'files', type: 'files', label: 'Affiche, photos ou documents', hint: 'L’affiche s’agrandit d’un geste sur le site.', kinds: everything },
    ],
    english: [
      { name: 'title_en', label: 'Titre en anglais', type: 'text', maxLength: 160 },
      { name: 'description_en', label: 'Description en anglais', type: 'textarea', maxLength: 4000 },
    ],
  },
  lessons: {
    title: 'École du dimanche',
    intro: 'Les leçons à lire sur le site et à télécharger. La plus récente est mise en avant sur la page d’accueil.',
    add: 'Ajouter une leçon',
    edit: 'Modifier la leçon',
    empty: 'Aucune leçon pour le moment.',
    draft: true,
    fields: [
      { name: 'title', label: 'Titre', type: 'text', required: true, maxLength: 200 },
      { name: 'date', label: 'Dimanche de la leçon', type: 'date', required: true, half: true },
      { name: 'verse', label: 'Verset clé', type: 'text', maxLength: 200, half: true, hint: 'Par exemple 1 Samuel 7:12.' },
      { name: 'summary', label: 'En une phrase', type: 'text', maxLength: 400, hint: 'Elle présente la leçon dans la liste.' },
      {
        name: 'files',
        type: 'files',
        label: 'Documents de la leçon',
        hint: 'Le fichier Word ou PDF, en français et en anglais si vous avez les deux.',
        kinds: everything,
        byLanguage: true,
      },
      {
        name: 'body',
        label: 'Texte à lire sur le site',
        type: 'richtext',
        hint: 'Il s’affiche bien sur un téléphone, sans rien télécharger. Un document Word se reprend en un clic.',
      },
    ],
    english: [
      { name: 'title_en', label: 'Titre en anglais', type: 'text', maxLength: 200 },
      { name: 'verse_en', label: 'Verset clé en anglais', type: 'text', maxLength: 200, half: true },
      { name: 'summary_en', label: 'En une phrase, en anglais', type: 'text', maxLength: 400 },
      { name: 'body_en', label: 'Texte en anglais', type: 'richtext' },
    ],
  },
  messages: {
    title: 'Prédications',
    intro: 'Les messages apportés à l’assemblée, à lire, écouter ou regarder.',
    add: 'Ajouter une prédication',
    edit: 'Modifier la prédication',
    empty: 'Aucune prédication pour le moment.',
    draft: true,
    fields: [
      { name: 'title', label: 'Titre', type: 'text', required: true, maxLength: 200 },
      { name: 'preacher', label: 'Prédicateur', type: 'text', required: true, maxLength: 120, half: true },
      { name: 'date', label: 'Date', type: 'date', required: true, half: true },
      { name: 'verses', label: 'Versets', type: 'text', maxLength: 200, hint: 'Par exemple Actes 2:38.' },
      {
        name: 'files',
        type: 'files',
        label: 'Enregistrement ou document',
        hint: 'Un son (MP3, M4A), une vidéo courte, des notes en PDF. Une prédication filmée en entier va mieux sur YouTube : collez son lien ci-dessous.',
        kinds: everything,
      },
      { name: 'videoUrl', label: 'Lien YouTube ou Facebook', type: 'url', maxLength: 500, hint: 'La vidéo se regarde sur le site.' },
      { name: 'audioUrl', label: 'Lien vers un enregistrement audio', type: 'url', maxLength: 500 },
      { name: 'description', label: 'Résumé', type: 'textarea', maxLength: 6000 },
    ],
    english: [
      { name: 'title_en', label: 'Titre en anglais', type: 'text', maxLength: 200 },
      { name: 'verses_en', label: 'Versets en anglais', type: 'text', maxLength: 200 },
      { name: 'description_en', label: 'Résumé en anglais', type: 'textarea', maxLength: 6000 },
    ],
  },
  departments: {
    title: 'Départements',
    intro: 'Les équipes de l’assemblée. Elles s’affichent au bas de la page Activités.',
    add: 'Ajouter un département',
    edit: 'Modifier le département',
    empty: 'Aucun département pour le moment.',
    draft: false,
    fields: [
      { name: 'name', label: 'Nom', type: 'text', required: true, maxLength: 120, half: true },
      { name: 'leader', label: 'Responsable', type: 'text', maxLength: 120, half: true },
      { name: 'description', label: 'Description', type: 'textarea', maxLength: 2000 },
      { name: 'files', type: 'files', label: 'Photo', hint: 'Une seule photo.', kinds: ['image'], max: 1 },
    ],
    english: [
      { name: 'name_en', label: 'Nom en anglais', type: 'text', maxLength: 120 },
      { name: 'description_en', label: 'Description en anglais', type: 'textarea', maxLength: 2000 },
    ],
  },
  testimonials: {
    title: 'Témoignages',
    intro: 'Les textes envoyés par les visiteurs restent invisibles tant que vous ne les publiez pas.',
    add: 'Ajouter un témoignage',
    edit: 'Modifier le témoignage',
    empty: 'Aucun témoignage pour le moment.',
    draft: true,
    fields: [
      { name: 'name', label: 'Nom', type: 'text', required: true, maxLength: 80, half: true },
      { name: 'role', label: 'Précision', type: 'text', maxLength: 120, half: true, hint: 'Par exemple « membre de la chorale ».' },
      { name: 'content', label: 'Témoignage', type: 'textarea', required: true, maxLength: 2000 },
    ],
    english: [{ name: 'content_en', label: 'Témoignage en anglais', type: 'textarea', maxLength: 2000 }],
  },
};
