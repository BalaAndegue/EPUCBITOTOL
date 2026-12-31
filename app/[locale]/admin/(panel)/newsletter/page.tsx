import NewsletterAdmin from '@/components/admin/NewsletterAdmin';
import { listSubscribers } from '@/lib/admin-content';
import { formatDate } from '@/lib/dates';
import { isMailConfigured } from '@/lib/mailer';
import { verseOfTheDay } from '@/lib/verses';

export const metadata = { title: 'Verset par email' };

export default async function NewsletterPage() {
  const subscribers = await listSubscribers();

  return (
    <NewsletterAdmin
      today={formatDate(new Date(), 'fr')}
      verses={[verseOfTheDay('fr'), verseOfTheDay('en')]}
      canSend={isMailConfigured()}
      subscribers={subscribers.map(({ id, email, createdAt }) => ({ id, email, since: formatDate(createdAt, 'fr') }))}
    />
  );
}
