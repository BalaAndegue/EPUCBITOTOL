import FileLibrary from '@/components/admin/FileLibrary';
import { getStorageUse } from '@/lib/admin-content';

export const metadata = { title: 'Photos et fichiers' };

export default async function FilesPage() {
  return <FileLibrary use={await getStorageUse()} />;
}
