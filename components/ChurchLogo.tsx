/* eslint-disable @next/next/no-img-element */

/** Logo de l'assemblée de Yaoundé, repris du dépliant officiel. Le fond est transparent. */
export default function ChurchLogo({ height = 48, className = '' }: { height?: number; className?: string }) {
  return (
    <img
      src="/site/logo.webp"
      alt=""
      width={Math.round((height * 143) / 216)}
      height={height}
      className={`shrink-0 ${className}`}
    />
  );
}
