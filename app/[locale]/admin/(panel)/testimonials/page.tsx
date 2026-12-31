import CollectionManager, { type Field } from '@/components/admin/CollectionManager';
import { deleteTestimonial, publishTestimonial, saveTestimonial } from '@/app/actions/admin';
import { listTestimonials } from '@/lib/admin-content';

export const metadata = { title: 'Témoignages' };

const fields: Field[] = [
  { name: 'name', label: 'Nom', type: 'text', required: true, maxLength: 80 },
  { name: 'role', label: 'Précision', type: 'text', maxLength: 120, hint: 'Par exemple « membre de la chorale ».' },
  { name: 'content', label: 'Témoignage', type: 'textarea', required: true, maxLength: 2000 },
  { name: 'content_en', label: 'Témoignage en anglais', type: 'textarea', maxLength: 2000 },
];

export default async function TestimonialsAdmin() {
  return (
    <CollectionManager
      title="Témoignages"
      intro="Les textes envoyés depuis le site restent invisibles tant que vous ne les publiez pas."
      labels={{
        add: 'Ajouter un témoignage',
        edit: 'Modifier le témoignage',
        empty: 'Aucun témoignage pour le moment.',
        saved: 'Témoignage enregistré.',
        deleted: 'Témoignage supprimé.',
      }}
      fields={fields}
      rows={await listTestimonials()}
      save={saveTestimonial}
      remove={deleteTestimonial}
      publish={publishTestimonial}
    />
  );
}
