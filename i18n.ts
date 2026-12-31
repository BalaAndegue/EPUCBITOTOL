import { getRequestConfig } from 'next-intl/server';
import { defaultLocale, isLocale } from './lib/locales';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = isLocale(requested) ? requested : defaultLocale;
  return {
    locale,
    timeZone: 'Africa/Douala',
    messages: (await import(`./messages/${locale}.json`)).default,
  };
});
