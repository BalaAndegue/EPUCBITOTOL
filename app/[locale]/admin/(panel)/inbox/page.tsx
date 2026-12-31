import Inbox from '@/components/admin/Inbox';
import { listMessages } from '@/lib/admin-content';

export const metadata = { title: 'Messages reçus' };

export default async function InboxPage() {
  return <Inbox messages={await listMessages()} />;
}
