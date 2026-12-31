import CollectionManager, { type Field } from '@/components/admin/CollectionManager';
import { deleteEvent, saveEvent } from '@/app/actions/admin';
import { listEvents } from '@/lib/admin-content';

export const metadata = { title: 'Événements' };

const fields: Field[] = [
  { name: 'title', label: 'Titre', type: 'text', required: true, maxLength: 160 },
  { name: 'title_en', label: 'Titre en anglais', type: 'text', maxLength: 160 },
  { name: 'date', label: 'Date', type: 'date', required: true },
  {
    name: 'time',
    label: 'Heure',
    type: 'text',
    required: true,
    maxLength: 40,
    hint: 'Par exemple 9h30, ou 22:00 – 01:00 pour une veillée.',
  },
  { name: 'location', label: 'Lieu', type: 'text', maxLength: 160, wide: true },
  { name: 'description', label: 'Description', type: 'textarea', required: true, maxLength: 4000 },
  { name: 'description_en', label: 'Description en anglais', type: 'textarea', maxLength: 4000 },
  { name: 'coverImage', label: 'Affiche ou photo', type: 'image' },
];

export default async function EventsAdmin() {
  return (
    <CollectionManager
      title="Événements"
      intro="Un événement disparaît du site le lendemain de sa date. Il reste ici, où vous pouvez le reprendre ou le supprimer."
      labels={{
        add: 'Ajouter un événement',
        edit: 'Modifier l’événement',
        empty: 'Aucun événement pour le moment.',
        saved: 'Événement enregistré.',
        deleted: 'Événement supprimé.',
      }}
      fields={fields}
      rows={await listEvents()}
      save={saveEvent}
      remove={deleteEvent}
    />
  );
}
