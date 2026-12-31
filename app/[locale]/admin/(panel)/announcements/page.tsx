import CollectionManager, { type Field } from '@/components/admin/CollectionManager';
import { deleteAnnouncement, saveAnnouncement } from '@/app/actions/admin';
import { listAnnouncements } from '@/lib/admin-content';

export const metadata = { title: 'Annonces' };

const fields: Field[] = [
  { name: 'title', label: 'Titre', type: 'text', required: true, maxLength: 160 },
  { name: 'title_en', label: 'Titre en anglais', type: 'text', maxLength: 160 },
  { name: 'content', label: 'Texte', type: 'textarea', required: true, maxLength: 6000 },
  { name: 'content_en', label: 'Texte en anglais', type: 'textarea', maxLength: 6000 },
  { name: 'isUrgent', label: 'Annonce urgente', type: 'checkbox' },
  { name: 'coverImage', label: 'Image', type: 'image' },
];

export default async function AnnouncementsAdmin() {
  return (
    <CollectionManager
      title="Annonces"
      intro="Sans version anglaise, les visiteurs anglophones lisent le texte français."
      labels={{
        add: 'Ajouter une annonce',
        edit: 'Modifier l’annonce',
        empty: 'Aucune annonce pour le moment.',
        saved: 'Annonce enregistrée.',
        deleted: 'Annonce supprimée.',
      }}
      fields={fields}
      rows={await listAnnouncements()}
      save={saveAnnouncement}
      remove={deleteAnnouncement}
    />
  );
}
