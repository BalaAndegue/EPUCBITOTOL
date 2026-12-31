import CollectionManager, { type Field } from '@/components/admin/CollectionManager';
import { deleteSermon, saveSermon } from '@/app/actions/admin';
import { listSermons } from '@/lib/admin-content';

export const metadata = { title: 'Prédications' };

const fields: Field[] = [
  { name: 'title', label: 'Titre', type: 'text', required: true, maxLength: 200 },
  { name: 'title_en', label: 'Titre en anglais', type: 'text', maxLength: 200 },
  { name: 'preacher', label: 'Prédicateur', type: 'text', required: true, maxLength: 120 },
  { name: 'date', label: 'Date', type: 'date', required: true },
  { name: 'verses', label: 'Versets', type: 'text', maxLength: 200, hint: 'Par exemple Actes 2:38.' },
  { name: 'verses_en', label: 'Versets en anglais', type: 'text', maxLength: 200 },
  { name: 'description', label: 'Résumé', type: 'textarea', maxLength: 6000 },
  { name: 'description_en', label: 'Résumé en anglais', type: 'textarea', maxLength: 6000 },
  { name: 'videoUrl', label: 'Lien vidéo', type: 'url', maxLength: 500, hint: 'Les vidéos YouTube et Facebook se lisent sur la page.' },
  { name: 'audioUrl', label: 'Lien audio', type: 'url', maxLength: 500, hint: 'Un fichier MP3 se lit sur la page.' },
];

export default async function SermonsAdmin() {
  return (
    <CollectionManager
      title="Prédications"
      labels={{
        add: 'Ajouter une prédication',
        edit: 'Modifier la prédication',
        empty: 'Aucune prédication pour le moment.',
        saved: 'Prédication enregistrée.',
        deleted: 'Prédication supprimée.',
      }}
      fields={fields}
      rows={await listSermons()}
      save={saveSermon}
      remove={deleteSermon}
    />
  );
}
