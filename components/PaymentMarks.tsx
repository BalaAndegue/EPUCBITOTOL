import { useTranslations } from 'next-intl';
import BrandMark from '@/components/BrandMark';

/** Les deux moyens de donner par téléphone, avec leurs logos. */
export default function PaymentMarks({ size = 52, className = '' }: { size?: number; className?: string }) {
  const t = useTranslations('Donate');

  return (
    <ul className={`flex flex-wrap gap-x-8 gap-y-4 font-semibold ${className}`}>
      {(['momo', 'orangeMoney'] as const).map((brand) => (
        <li key={brand} className="flex items-center gap-3">
          <BrandMark brand={brand} size={size} />
          {t(brand)}
        </li>
      ))}
    </ul>
  );
}
