/** Toutes les dates du site sont lues à l'heure de Yaoundé, quel que soit le serveur ou le visiteur. */
const TIME_ZONE = 'Africa/Douala';

const intlLocale = (locale: string) => (locale === 'en' ? 'en-GB' : 'fr-FR');

export function formatDate(date: Date | string, locale: string): string {
  const text = new Date(date).toLocaleDateString(intlLocale(locale), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: TIME_ZONE,
  });
  return locale === 'en' ? text : text.replace(/^1 /, '1er ');
}

/** « 31/12/2026 », là où la place manque. */
export const formatShortDate = (date: Date | string) => new Date(date).toLocaleDateString('fr-FR', { timeZone: TIME_ZONE });

export function dateParts(date: Date | string, locale: string): { weekday: string; day: string; month: string } {
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Date(date).toLocaleDateString(intlLocale(locale), { ...options, timeZone: TIME_ZONE });
  return {
    weekday: part({ weekday: 'long' }),
    day: part({ day: 'numeric' }),
    month: part({ month: 'short' }),
  };
}

/** « 18:30 » devient « 18h30 » en français ; tout autre texte est laissé tel quel. */
export function formatTime(time: string, locale: string): string {
  return locale === 'fr' ? time.replace(/\b(\d{1,2}):(\d{2})\b/g, '$1h$2') : time;
}

/** Date du jour à Yaoundé au format AAAA-MM-JJ. */
export function todayInYaounde(now = new Date()): string {
  return now.toLocaleDateString('en-CA', { timeZone: TIME_ZONE });
}

/** Minuit UTC du jour courant : les dates d'événements sont enregistrées ainsi. */
export function startOfToday(now = new Date()): Date {
  return new Date(`${todayInYaounde(now)}T00:00:00.000Z`);
}

/** Jour de la semaine (0 = dimanche) et minutes écoulées depuis minuit, à Yaoundé. */
export function clockInYaounde(now = new Date()): { weekday: number; minutes: number } {
  const weekday = new Date(`${todayInYaounde(now)}T00:00:00.000Z`).getUTCDay();
  const [hours, minutes] = now
    .toLocaleTimeString('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit' })
    .split(':')
    .map(Number);
  return { weekday, minutes: hours * 60 + minutes };
}

/** « 31 décembre 2026 à 18:05 », pour les messages reçus. */
export function formatDateTime(date: Date | string, locale: string): string {
  const time = new Date(date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: TIME_ZONE });
  return `${formatDate(date, locale)} à ${formatTime(time, locale)}`;
}
