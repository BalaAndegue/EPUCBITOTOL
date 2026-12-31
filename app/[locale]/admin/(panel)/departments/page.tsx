import CollectionManager, { type Field } from '@/components/admin/CollectionManager';
import { deleteDepartment, saveDepartment } from '@/app/actions/admin';
import { listDepartments } from '@/lib/admin-content';

export const metadata = { title: 'Départements' };

const fields: Field[] = [
  { name: 'name', label: 'Nom', type: 'text', required: true, maxLength: 120 },
  { name: 'leader', label: 'Responsable', type: 'text', maxLength: 120 },
  { name: 'description', label: 'Description', type: 'textarea', maxLength: 2000, wide: true },
  { name: 'coverImage', label: 'Photo', type: 'image' },
];

export default async function DepartmentsAdmin() {
  return (
    <CollectionManager
      title="Départements"
      intro="Ils s’affichent sur la page Activités."
      labels={{
        add: 'Ajouter un département',
        edit: 'Modifier le département',
        empty: 'Aucun département pour le moment.',
        saved: 'Département enregistré.',
        deleted: 'Département supprimé.',
      }}
      fields={fields}
      rows={await listDepartments()}
      save={saveDepartment}
      remove={deleteDepartment}
    />
  );
}
